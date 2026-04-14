const db = require('../config/database');

const getDocuments = async (req, res) => {
    const { leaveId } = req.params;
    try {
        const [documents] = await db.query('SELECT * FROM documents WHERE leave_id = ?', [leaveId]);
        res.json({ success: true, documents });
    } catch (error) {
        console.error('Error fetching documents:', error);
        res.status(500).json({ success: false, message: 'Error fetching documents' });
    }
};

const uploadDocument = async (req, res) => {
    // In a real app, use multer to handle file upload
    // For this example, we just save the metadata
    const { leaveId, fileName, filePath } = req.body;
    try {
        await db.query(
            'INSERT INTO documents (leave_id, file_name, file_path) VALUES (?, ?, ?)',
            [leaveId, fileName, filePath]
        );
        res.json({ success: true, message: 'Document uploaded successfully' });
    } catch (error) {
        console.error('Error uploading document:', error);
        res.status(500).json({ success: false, message: 'Error uploading document' });
    }
};

module.exports = {
    getDocuments,
    uploadDocument
};
