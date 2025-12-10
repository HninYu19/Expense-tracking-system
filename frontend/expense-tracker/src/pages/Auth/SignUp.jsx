import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "../../components/layouts/AuthLayout";
import Input from "../../components/Inputs/Input";
import ProfilePhotoSelector from "../../components/Inputs/ProfilePhotoSelector";
import { validateEmail } from "../../utils/helper";
import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/api";
import { UserContext } from "../../context/UserContext";
import uploadImage from "../../utils/uploadImage";

const SignUp = () => {
  const [profilePic, setProfilePic] = useState(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    setLoading(true);

    if (!fullName) {
      setError("Please enter your full name.");
      setLoading(false);
      return;
    }
    
    if (!validateEmail(email)) {
      setError("Please enter a valid email.");
      setLoading(false);
      return;
    }
    
    if (!password || password.length < 8) {
      setError("Password must be at least 8 characters long.");
      setLoading(false);
      return;
    }

    try {
      let profileImageUrl = "";

      if (profilePic) {
        const imgUploadRes = await uploadImage(profilePic);
        profileImageUrl = imgUploadRes.imageUrl || "";
      }

      console.log("📤 Sending signup request with:", { fullName, email, profileImageUrl });
      
      const response = await axiosInstance.post(API_PATHS.AUTH.Register, {
        fullName,
        email,
        password,
        profileImageUrl,
      });

      console.log("✅ Signup API response:", response);
      console.log("✅ Signup API response data:", response.data);

      const responseData = response.data;
      
      // Check if user already exists
      if (responseData.message && responseData.message.includes("already exists")) {
        setError("An account with this email already exists. Please try logging in instead.");
        setLoading(false);
        return;
      }
      
      // If signup is successful (even if backend returns token, we want to go to login)
      if (responseData.message === "User registered successfully" || 
          responseData.success === true || 
          responseData.user) {
        
        // Clear any auto-login data if backend provided it
        if (responseData.token) {
          // We'll ignore the token and not save it
          console.log("⚠️ Backend provided token but we're redirecting to login instead");
        }
        
        setSuccess(true);
        setError(null);
        
        // Show success message and redirect to login after 2 seconds
        setTimeout(() => {
          navigate("/login");
        }, 2000);
        
      } else {
        // Generic success if we can't determine exact response
        setSuccess(true);
        setError(null);
        
        setTimeout(() => {
          navigate("/login");
        }, 2000);
      }
      
    } catch (error) {
      console.error("❌ Signup error:", error);
      console.error("❌ Signup error response:", error.response);
      
      if (error.response) {
        const { status, data } = error.response;
        
        if (status === 409 || status === 400) {
          if (data.message && data.message.includes("already exists")) {
            setError("An account with this email already exists. Please try logging in.");
          } else {
            setError(data.message || "User already exists with this email.");
          }
        } else if (status === 422) {
          setError(data.message || "Please check your input fields.");
        } else if (status === 500) {
          setError("Server error. Please try again later.");
        } else {
          setError(data.message || "An error occurred during signup.");
        }
      } else if (error.request) {
        setError("No response from server. Please check your connection.");
      } else {
        setError("An unexpected error occurred: " + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // Add debug function to clear all data
  const clearAllData = () => {
    localStorage.clear();
    sessionStorage.clear();
    setError("All local data cleared. Try signing up again.");
  };

  return (
    <AuthLayout>
      <div className="lg:w-[100%] h-auto mt-10 md:mt-0 flex flex-col justify-center">
        <h3 className="text-xl font-semibold text-black">Create an Account</h3>
        <p className="text-xs text-slate-700 mt-[5px] mb-6">Join us by entering your details below</p>

        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-700 font-medium">✅ Account Created Successfully!</p>
            <p className="text-green-600 text-sm mt-1">
              Redirecting to login page...
            </p>
          </div>
        )}

        <form onSubmit={handleSignUp}>
          <ProfilePhotoSelector image={profilePic} setImage={setProfilePic} />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              value={fullName}
              onChange={({ target }) => setFullName(target.value)}
              label="Full Name"
              placeholder="Enter your full name"
              type="text"
              required
            />
            <Input
              value={email}
              onChange={({ target }) => setEmail(target.value)}
              label="Email Address"
              placeholder="Enter your email"
              type="email"
              required
            />
            <div className="col-span-2">
              <Input
                value={password}
                onChange={({ target }) => setPassword(target.value)}
                label="Password"
                placeholder="Min 8 Characters"
                type="password"
                required
              />
            </div>
          </div>

          {error && (
            <div className="my-2">
              <p className="text-red-500 text-sm">{error}</p>
              {error.includes("already exists") && (
                <Link to="/login" className="text-blue-500 text-sm underline">
                  Click here to login instead
                </Link>
              )}
            </div>
          )}
          
          <button 
            type="submit" 
            className="btn-primary w-full disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>


          <p className="text-[12px] text-slate-700 mt-4">
            Already have an account?{" "}
            <Link className="font-medium text-primary underline" to="/login">
              Login
            </Link>
          </p>
        </form>
      </div>
    </AuthLayout>
  );
};

export default SignUp;