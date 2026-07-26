const fs = require('fs');
const file = 'src/components/DocumentCenter.tsx';
let content = fs.readFileSync(file, 'utf8');

// Add ShareIcon
if (!content.includes('ShareIcon')) {
    const shareIcon = \nconst ShareIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>);\n;
    content = content.replace('export default DocumentCenter;', shareIcon + '\nexport default DocumentCenter;');
}

// Add handleShare
if (!content.includes('handleShare')) {
    const handleShare =     const handleShare = async (doc: Document) => {
        const fullUrl = window.location.origin + doc.url;
        if (navigator.share) {
            try { await navigator.share({ title: doc.title, text: 'Check out this document', url: fullUrl }); } catch(e) {}
        } else {
            navigator.clipboard.writeText(fullUrl);
            alert('Link copied to clipboard!');
        }
    };\n;
    content = content.replace('    const handleDelete = async', handleShare + '\n    const handleDelete = async');
}

// Add share button to JSX
const targetJsx = <DownloadIcon />
                                </a>;
const replacementJsx = <DownloadIcon />
                                </a>
                                <button onClick={() => handleShare(doc)} className="text-gray-500 hover:bg-gray-100 p-1.5 rounded-lg transition-colors ml-2" title="Share">
                                    <ShareIcon />
                                </button>;
content = content.replace(targetJsx, replacementJsx);

fs.writeFileSync(file, content);
console.log('DocumentCenter patched successfully.');
