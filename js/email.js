/**
 * Mock email service — simulates confirmation emails on submission
 */
const EmailService = {
  sendConfirmation(submission) {
    const clientEmail = {
      to: submission.email,
      subject: 'We received your immigration intake form — Maple Legal',
      body: this._clientBody(submission)
    };

    const officeEmail = {
      to: OFFICE_EMAIL,
      subject: `New intake: ${submission.fullName} — ${submission.id}`,
      body: this._officeBody(submission)
    };

    const log = JSON.parse(localStorage.getItem('maple_legal_email_log') || '[]');
    log.unshift({
      sentAt: new Date().toISOString(),
      clientEmail,
      officeEmail
    });
    localStorage.setItem('maple_legal_email_log', JSON.stringify(log.slice(0, 50)));

    return { clientEmail, officeEmail };
  },

  _clientBody(s) {
    return `Dear ${s.fullName},

Thank you for completing the immigration intake questionnaire with Maple Legal.

We have received your information and a member of our team will review your submission within 2 business days.

Reference number: ${s.id}
Program of interest: ${formatLabel(PROGRAM_LABELS, s.program)}

If you have urgent questions, please call us at (416) 555-0100.

Best regards,
Maple Legal Immigration Team
intake@maplelegal.ca`;
  },

  _officeBody(s) {
    const lines = [
      `New intake submission received.`,
      ``,
      `Reference: ${s.id}`,
      `Name: ${s.fullName}`,
      `Email: ${s.email}`,
      `Phone: ${s.phone}`,
      `Program: ${formatLabel(PROGRAM_LABELS, s.program)}`,
      `Nationality: ${s.nationality}`,
      `Current country: ${s.currentCountry}`,
      `Education: ${formatLabel(EDUCATION_LABELS, s.education)}`,
    ];

    if (s.languageTest === 'yes') {
      lines.push(`Language test: ${s.testType?.toUpperCase()} — L:${s.scoreListening} R:${s.scoreReading} W:${s.scoreWriting} S:${s.scoreSpeaking}`);
    }

    if (s.additionalNotes) {
      lines.push(``, `Notes: ${s.additionalNotes}`);
    }

    lines.push(``, `View full details in the Team Portal.`);
    return lines.join('\n');
  }
};
