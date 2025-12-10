import React from "react";

const Modal = ({ isOpen, onClose, title, children }) => {

    if (!isOpen) return null;

    return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
        <div className="relative w-full max-w-md p-4 bg-white rounded-lg shadow-lg">
            <div className="relative bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">{title}</h3>

                    <button type="button" className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-grey-900 rounded-lg text-sm w-8 h-8 inline-flex justify-center"
                        onClick={onClose}>
                        <svg className="w-3 h-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"/>
                        </svg>
                        <span className="sr-only">Close modal</span>
                        </button>
                </div>
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    </div>
}

export default Modal;