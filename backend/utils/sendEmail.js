import nodemailer from 'nodemailer';
import { config } from '../config/config.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Load an HTML email template and replace {{placeholder}} tokens.
 * @param {string} templateName - filename without path (e.g. 'resetPassword.html')
 * @param {Object} variables    - key/value pairs to replace in the template
 * @returns {string} rendered HTML
 */
export const loadTemplate = (templateName, variables = {}) => {
    const templatePath = path.join(__dirname, '..', 'templates', templateName);
    let html = fs.readFileSync(templatePath, 'utf-8');
    for (const [key, value] of Object.entries(variables)) {
        html = html.replaceAll(`{{${key}}}`, value);
    }
    return html;
};

/**
 * Send an email.
 * @param {Object} options
 * @param {string} options.email     - recipient address
 * @param {string} options.subject   - email subject
 * @param {string} [options.html]    - raw HTML (takes precedence over template)
 * @param {string} [options.template]- template filename
 * @param {Object} [options.vars]    - variables to inject into the template
 * @param {string} [options.message] - plain-text fallback
 */
const sendEmail = async (options) => {
    const transporter = nodemailer.createTransport({
        service: config.EMAIL_SERVICE || 'gmail',
        auth: {
            user: config.EMAIL_USER,
            pass: config.EMAIL_PASS,
        },
    });

    // Resolve HTML: explicit html > template file > undefined
    let resolvedHtml = options.html;
    if (!resolvedHtml && options.template) {
        resolvedHtml = loadTemplate(options.template, options.vars || {});
    }

    const mailOptions = {
        from: `"FullStack Academy" <${config.EMAIL_USER}>`,
        to: options.email,
        subject: options.subject,
        text: options.message || '',
        html: resolvedHtml || undefined,
    };

    await transporter.sendMail(mailOptions);
};

export default sendEmail;
