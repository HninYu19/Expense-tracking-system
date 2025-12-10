import React, {useState} from "react";
import EmojiPicker from "emoji-picker-react";
import { LuImage, LuX } from "react-icons/lu";

const EmojiPickerPopup = ({ icon, onSelect }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    return (
        <div className="relative inline-block">
            <div 
                className="input-box flex items-center gap-2 border rounded-lg px-3 py-2 cursor-pointer" 
                onClick={() => setIsOpen(true)}
            >
                <div className="flex items-center gap-2">
                    {icon ? (
                        <span className="text-2xl">{icon}</span>
                    ) : (
                        <LuImage className="text-gray-400" size={20} />
                    )}
                </div>
                <p className="text-sm text-gray-500">{icon ? "Change Icon" : "Select Icon"}</p>
            </div>
            {isOpen && (
                <div className="absolute z-10 mt-2">
                    <button 
                        className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 z-20" 
                        onClick={() => setIsOpen(false)}
                    >
                        <LuX size={20} />
                    </button>
                    <EmojiPicker
                        open={isOpen}
                        onEmojiClick={(emojiData) => {
                            // Return the emoji character, not URL
                            onSelect(emojiData.emoji);
                            setIsOpen(false);
                        }}
                    />
                </div>
            )}
        </div>
    );
};

export default EmojiPickerPopup;