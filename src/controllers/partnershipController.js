const path = require('node:path');
const partnershipModel = require('../models/partnershipModel');
const auditModel = require('../models/auditModel');
const mailer = require('../services/mailer');

function renderPartnership(req, res) {
  return res.render('page/partnership', { title: 'Business partnership', partnership: null });
}

function downloadAgreement(req, res) {
  return res.download(
    path.join(__dirname, '..', '..', 'public', 'documents', 'VJU-Tech-Partnership-Agreement.doc'),
    'VJU-Tech-Partnership-Agreement.doc'
  );
}

async function submitPartnership(req, res, next) {
  try {
    const {
      fullName,
      email,
      phone,
      businessName,
      businessType,
      websiteStatus,
      confirmNoWebsite
    } = req.body;
    const required = [fullName, email, phone, businessName, businessType, websiteStatus];
    if (required.some((value) => !String(value || '').trim()) || confirmNoWebsite !== 'on') {
      return res.status(400).render('page/partnership', {
        title: 'Business partnership',
        partnership: { error: 'Complete every required field and confirm that your business does not currently have a website.' }
      });
    }
    if (!req.file) {
      return res.status(400).render('page/partnership', {
        title: 'Business partnership',
        partnership: { error: 'Upload the signed agreement document to submit your application.' }
      });
    }

    const submission = await partnershipModel.createSubmission({
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone).trim(),
      businessName: String(businessName).trim(),
      businessType: String(businessType).trim(),
      websiteStatus: String(websiteStatus).trim(),
      agreementName: req.file.originalname,
      agreementMimeType: req.file.mimetype,
      agreementSize: req.file.size,
      agreementData: req.file.buffer
    });
    await auditModel.record({
      action: 'partnership.created',
      entityType: 'partnership_submission',
      entityId: submission.id,
      metadata: { email: submission.email, businessName: submission.business_name },
      req
    });
    await mailer.send({
      to: submission.email,
      subject: 'VJU Tech received your partnership agreement',
      text: 'Thank you. Your signed partnership agreement has been received and our team will review it.'
    });
    return res.render('page/partnership', {
      title: 'Business partnership',
      partnership: { success: 'Your signed agreement has been submitted successfully. Our team will review it and contact you.' }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { renderPartnership, downloadAgreement, submitPartnership };
