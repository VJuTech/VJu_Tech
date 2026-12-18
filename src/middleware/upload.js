const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'text/plain', 'application/zip'];
    callback(null, allowed.includes(file.mimetype));
  }
});

const contentImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    callback(null, allowed.includes(file.mimetype));
  }
});

const partnershipAgreementUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png'
    ];
    callback(null, allowed.includes(file.mimetype));
  }
});

function handlePartnershipAgreementUpload(req, res, next) {
  partnershipAgreementUpload.single('agreementFile')(req, res, (error) => {
    if (!error) return next();
    const message = error.code === 'LIMIT_FILE_SIZE'
      ? 'The agreement document must be 10 MB or smaller.'
      : 'Upload a PDF, Word, JPG, or PNG agreement document.';
    return res.status(400).render('page/partnership', {
      title: 'Business partnership',
      partnership: { error: message }
    });
  });
}

module.exports = upload;
module.exports.contentImage = contentImageUpload;
module.exports.partnershipAgreementUpload = handlePartnershipAgreementUpload;
