import React, { useState } from 'react';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { supabase } from '../supabaseClient';
import { sendNotification } from '../utils/notificationUtils';

interface VideoCallProps {
    roomName: string;
    userName: string;
    onEndCall: () => void;
    currentUserEmail: string; // To identify caller
    initialVoiceOnly?: boolean;
}

const VideoCall: React.FC<VideoCallProps> = ({ roomName, userName, onEndCall, currentUserEmail, initialVoiceOnly = false }) => {
    const [loading, setLoading] = useState(true);
    const [inviteEmail, setInviteEmail] = useState('');
    const [voiceOnly, setVoiceOnly] = useState(initialVoiceOnly);

    const handleInvite = async () => {
        if (!inviteEmail) return alert('Please enter an email');

        // Send notification via utility
        await sendNotification(inviteEmail, 'Incoming Video Call', `${userName} is inviting you to a video call in room: ${roomName}`, 'info');

        alert(`Invite sent to ${inviteEmail}`);
        setInviteEmail('');
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black flex flex-col">
            {/* Call Controls Bar */}
            <div className="bg-gray-900 text-white p-4 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <h2 className="font-bold text-lg">call: {roomName}</h2>
                    <label className="flex items-center gap-2 cursor-pointer bg-gray-800 px-3 py-1 rounded-full">
                        <input
                            type="checkbox"
                            checked={voiceOnly}
                            onChange={(e) => setVoiceOnly(e.target.checked)}
                            className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                        />
                        <span className="text-sm">Voice Only Mode</span>
                    </label>
                </div>

                <div className="flex gap-2">
                    <input
                        type="text"
                        placeholder="Invite email..."
                        className="bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                    />
                    <button
                        onClick={handleInvite}
                        className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm font-medium"
                    >
                        Invite
                    </button>
                    <button
                        onClick={onEndCall}
                        className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded font-medium"
                    >
                        End Call
                    </button>
                </div>
            </div>

            <div className="flex-1 relative">
                {loading && (
                    <div className="absolute inset-0 flex items-center justify-center text-white">
                        Loading Jitsi Meet...
                    </div>
                )}
                <JitsiMeeting
                    domain="meet.ffmuc.net"
                    roomName={roomName}
                    configOverwrite={{
                        startWithAudioMuted: false,
                        startWithVideoMuted: voiceOnly,
                        disableThirdPartyRequests: true,
                        prejoinPageEnabled: false,
                        requireDisplayName: true,
                        hideConferenceTimer: false,
                        // Enable "Lobby Mode" bypass if possible on public servers (usually requires room ownership)
                        // But for public meet.jit.si, anyone is moderator if they joined first.
                        // We will add 'waitForModerator: false' just in case it's respected.
                        waitForModerator: false,
                    }}
                    interfaceConfigOverwrite={{
                        SHOW_JITSI_WATERMARK: false,
                        TOOLBAR_BUTTONS: [
                            'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
                            'fodeviceselection', 'hangup', 'profile', 'chat', 'recording',
                            'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
                            'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
                            'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone',
                            'security'
                        ]
                    }}
                    userInfo={{
                        displayName: userName,
                        email: currentUserEmail
                    }}
                    onApiReady={(externalApi) => {
                        setLoading(false);
                        // Listen for toggle updates if needed
                    }}
                    getIFrameRef={(iframeRef) => { iframeRef.style.height = '100%'; }}
                />
            </div>
        </div>
    );
};

export default VideoCall;
