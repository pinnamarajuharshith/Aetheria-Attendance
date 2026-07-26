const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const desktopPath = path.join(process.env.USERPROFILE || process.env.HOMEPATH, 'Desktop', 'Aetheria_OS_Video_Script.pdf');
const doc = new PDFDocument({ margin: 50 });
doc.pipe(fs.createWriteStream(desktopPath));

// Title
doc.fontSize(24).font('Helvetica-Bold').fillColor('#004F8F').text('Aetheria OS - Video Walkthrough Script', { align: 'center' });
doc.moveDown(2);

const addScene = (title, content) => {
    doc.fontSize(16).font('Helvetica-Bold').fillColor('#333333').text(title);
    doc.moveDown(0.5);
    doc.fontSize(12).font('Helvetica').fillColor('#555555').text(content, { lineGap: 5 });
    doc.moveDown(1.5);
};

addScene('Scene 1: Introduction (0:00 - 0:30)', 
    "Visual: Start on the Aetheria OS Login Screen.\n" +
    "Voiceover: \"Welcome to Aetheria OS, the ultimate Standalone Attendance and Enterprise Management digital twin.\"\n" +
    "Action: Show logging in using the primary Admin credentials. Point out the 'Face Authentication' kiosk mode toggle."
);

addScene('Scene 2: The Dashboard & AI Twin (0:30 - 1:15)', 
    "Visual: Main Dashboard Overview.\n" +
    "Voiceover: \"Once logged in, you have a complete bird's-eye view of your enterprise.\"\n" +
    "Action: Scroll through the Dashboard widgets. Highlight the AI Twin feature on the sidebar.\n" +
    "Voiceover: \"Our proprietary AI Twin feature allows seamless querying of company data directly via chat, entirely offline.\""
);

addScene('Scene 3: Team & Employee Management (1:15 - 2:00)', 
    "Visual: Navigate to 'Directory' and 'Teams' in the sidebar.\n" +
    "Voiceover: \"Managing your workforce is effortless. Group employees into Teams, assign Shifts, and monitor real-time tracking.\"\n" +
    "Action: Show the Employee Directory list, then switch to the 'Teams' view. Click on a sample user like Alice Smith."
);

addScene('Scene 4: Leave Approvals & Tasks (2:00 - 2:45)', 
    "Visual: Navigate to 'Leaves' and 'Tasks'.\n" +
    "Voiceover: \"Employees can submit leave requests directly from their portal. As an Admin, you can approve or reject them with a single click.\"\n" +
    "Action: Show the pending leave requests. Approve one of them. Show the Tasks board with priority levels."
);

addScene('Scene 5: Advanced Admin Controls (2:45 - 3:15)', 
    "Visual: Navigate to 'Admin Panel'.\n" +
    "Voiceover: \"Aetheria OS is designed for secure, standalone deployments with deep customization.\"\n" +
    "Action: Show the role management, developer overrides, and the SaaS Gateway configuration options."
);

addScene('Scene 6: Outro (3:15 - 3:30)', 
    "Visual: Zoom out to the full Dashboard, then fade to the Aetheria logo.\n" +
    "Voiceover: \"Aetheria OS - Total control, absolute privacy. Secure your enterprise today.\""
);

doc.end();
console.log('PDF successfully saved to: ' + desktopPath);
