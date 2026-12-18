const db = require('../database/connect');

async function createSubmission({
  fullName,
  email,
  phone,
  businessName,
  businessType,
  websiteStatus,
  agreementName,
  agreementMimeType,
  agreementSize,
  agreementData
}) {
  const result = await db.query(
    `INSERT INTO partnership_submissions
       (full_name, email, phone, business_name, business_type, website_status,
        agreement_name, agreement_mime_type, agreement_size, agreement_data)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING id, full_name, email, business_name, status, created_at`,
    [fullName, email, phone, businessName, businessType, websiteStatus,
      agreementName, agreementMimeType, agreementSize, agreementData]
  );
  return result.rows[0];
}

async function findAll() {
  const result = await db.query(
    `SELECT id, full_name, email, phone, business_name, business_type, website_status,
            agreement_name, agreement_mime_type, agreement_size, status, created_at, updated_at
     FROM partnership_submissions
     ORDER BY created_at DESC`
  );
  return result.rows;
}

async function findAgreement(id) {
  const result = await db.query(
    `SELECT agreement_name, agreement_mime_type, agreement_data
     FROM partnership_submissions
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function updateStatus(id, status) {
  const result = await db.query(
    `UPDATE partnership_submissions
     SET status = $2, updated_at = NOW()
     WHERE id = $1
     RETURNING id, status`,
    [id, status]
  );
  return result.rows[0] || null;
}

module.exports = { createSubmission, findAll, findAgreement, updateStatus };
