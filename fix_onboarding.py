import re

with open('C:\\Users\\DELL\\Desktop\\Standalone_Attendance\\src\\components\\Onboarding.tsx', 'r') as f:
    content = f.read()

# Add new states
state_target = "const [documentType, setDocumentType] = useState<'Onboarding' | 'Offboarding' | 'ID Card'>('Onboarding');"
state_insertion = """const [documentType, setDocumentType] = useState<'Onboarding' | 'Offboarding' | 'ID Card'>('Onboarding');
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const [extraInfo, setExtraInfo] = useState({ phone: '', aadhar: '', address: '' });

    const openCamera = async () => {
        setIsCameraOpen(true);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
        } catch (err) {
            alert('Camera error: ' + err);
        }
    };

    const capturePhoto = () => {
        if (videoRef.current) {
            const canvas = document.createElement('canvas');
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(videoRef.current, 0, 0);
            setCapturedImage(canvas.toDataURL('image/jpeg'));
            setIsCameraOpen(false);
            const stream = videoRef.current.srcObject as MediaStream;
            stream?.getTracks().forEach(track => track.stop());
        }
    };
"""
content = content.replace(state_target, state_insertion)

# Import useRef
import_target = "import React, { useState, useEffect } from 'react';"
import_insertion = "import React, { useState, useEffect, useRef } from 'react';"
content = content.replace(import_target, import_insertion)

# UI additions
ui_target = """                                  <button
                                      onClick={() => window.print()}"""
ui_insertion = """                                  <div className="space-y-2">
                                      <input type="text" placeholder="Phone" className="w-full p-2 border rounded" value={extraInfo.phone} onChange={e => setExtraInfo({...extraInfo, phone: e.target.value})} />
                                      <input type="text" placeholder="Aadhar" className="w-full p-2 border rounded" value={extraInfo.aadhar} onChange={e => setExtraInfo({...extraInfo, aadhar: e.target.value})} />
                                      <input type="text" placeholder="Address" className="w-full p-2 border rounded" value={extraInfo.address} onChange={e => setExtraInfo({...extraInfo, address: e.target.value})} />
                                  </div>
                                  {!isCameraOpen ? (
                                      <button onClick={openCamera} className="w-full mt-2 bg-blue-100 text-blue-700 py-2 rounded-lg font-medium">Open Camera</button>
                                  ) : (
                                      <div className="flex flex-col gap-2">
                                          <video ref={videoRef} autoPlay className="w-full rounded bg-black"></video>
                                          <button onClick={capturePhoto} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium">Capture Photo</button>
                                      </div>
                                  )}
                                  <button
                                      onClick={() => window.print()}"""
content = content.replace(ui_target, ui_insertion)

# Replace ID Card avatar with captured image if available
avatar_target = """{selectedEmployeeForDoc.avatar_url || selectedEmployeeForDoc.avatar ? ("""
avatar_insertion = """{capturedImage ? (<img src={capturedImage} alt="Captured" className="w-32 h-32 rounded-full border-4 border-gray-100 object-cover mb-4 shadow-sm" />) : selectedEmployeeForDoc.avatar_url || selectedEmployeeForDoc.avatar ? ("""
content = content.replace(avatar_target, avatar_insertion)

# Replace the closing parenthesis for the avatar condition
# Since it's nested now, we just let it fall back.
# Actually, it's easier to replace the block
block_target = """                                                      {selectedEmployeeForDoc.avatar_url || selectedEmployeeForDoc.avatar ? (
                                                          <img src={selectedEmployeeForDoc.avatar_url || selectedEmployeeForDoc.avatar} alt="Employee" className="w-32 h-32 rounded-full border-4 border-gray-100 object-cover mb-4 shadow-sm" />
                                                      ) : (
                                                          <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 mb-4 text-xs p-2 text-center">
                                                              [Face Descriptors Configured]
                                                          </div>
                                                      )}"""
block_insertion = """                                                      {capturedImage ? (
                                                          <img src={capturedImage} alt="Employee" className="w-32 h-32 rounded-full border-4 border-gray-100 object-cover mb-4 shadow-sm" />
                                                      ) : selectedEmployeeForDoc.avatar_url || selectedEmployeeForDoc.avatar ? (
                                                          <img src={selectedEmployeeForDoc.avatar_url || selectedEmployeeForDoc.avatar} alt="Employee" className="w-32 h-32 rounded-full border-4 border-gray-100 object-cover mb-4 shadow-sm" />
                                                      ) : (
                                                          <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center text-gray-400 mb-4 text-xs p-2 text-center">
                                                              [Face Descriptors Configured]
                                                          </div>
                                                      )}"""
content = content.replace(block_target, block_insertion)

# Append extra info to Onboarding Letter
letter_target = """<h1 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-4">Onboarding Letter</h1>"""
letter_insertion = """<h1 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-4">Onboarding Letter</h1>
                                                  {capturedImage && <img src={capturedImage} className="w-24 h-24 absolute top-8 right-8 rounded shadow" />}"""
content = content.replace(letter_target, letter_insertion)

letter_target2 = """<p><strong>Department:</strong> {selectedEmployeeForDoc.department || 'General'}</p>"""
letter_insertion2 = """<p><strong>Department:</strong> {selectedEmployeeForDoc.department || 'General'}</p>
                                                      {extraInfo.phone && <p><strong>Phone:</strong> {extraInfo.phone}</p>}
                                                      {extraInfo.aadhar && <p><strong>Aadhar:</strong> {extraInfo.aadhar}</p>}
                                                      {extraInfo.address && <p><strong>Address:</strong> {extraInfo.address}</p>}"""
content = content.replace(letter_target2, letter_insertion2)

with open('C:\\Users\\DELL\\Desktop\\Standalone_Attendance\\src\\components\\Onboarding.tsx', 'w') as f:
    f.write(content)
