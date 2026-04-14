const nodemailer = require('nodemailer');

// Email configuration
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Verify connection on startup
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Email service not configured:', error);
  } else {
    console.log('✅ Email service ready to send messages');
  }
});

// Send email function
const sendEmail = async (options) => {
  try {
    const mailOptions = {
      from: `"Empathica" <${process.env.SMTP_FROM_EMAIL || 'noreply@empathica.com'}>`,
      to: options.email,
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent to ${options.email}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    return { success: false, error: error.message };
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, resetToken, userName) => {
  const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4f46e5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .button { display: inline-block; background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #6b7280; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Empathica</h1>
        </div>
        <div class="content">
          <h2>Reset Your Password</h2>
          <p>Hello ${userName || 'User'},</p>
          <p>We received a request to reset your password for your Empathica account. Click the button below to create a new password:</p>
          <div style="text-align: center;">
            <a href="${resetUrl}" class="button">Reset Password</a>
          </div>
          <p>Or copy and paste this link into your browser:</p>
          <p><a href="${resetUrl}">${resetUrl}</a></p>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
          <hr>
          <p><strong>Need help?</strong> Contact our support team at support@empathica.com</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Empathica. All rights reserved.</p>
          <p>Your emotional wellness companion</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  const text = `
    Reset Your Password
    
    Hello ${userName || 'User'},
    
    We received a request to reset your password for your Empathica account.
    
    Click this link to reset your password:
    ${resetUrl}
    
    This link will expire in 1 hour.
    
    If you didn't request this, please ignore this email.
    
    Need help? Contact our support team at support@empathica.com
  `;
  
  return await sendEmail({
    email,
    subject: 'Empathica - Password Reset Request',
    text,
    html
  });
};

// Send welcome email
const sendWelcomeEmail = async (email, userName) => {
  const loginUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/login`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4f46e5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .button { display: inline-block; background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .features { display: flex; gap: 20px; margin: 20px 0; }
        .feature { flex: 1; text-align: center; padding: 15px; background: white; border-radius: 8px; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #6b7280; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to Empathica!</h1>
        </div>
        <div class="content">
          <h2>Hello ${userName || 'there'}! 👋</h2>
          <p>Thank you for joining Empathica, your AI-powered emotional wellness companion.</p>
          
          <div class="features">
            <div class="feature">
              <h3>📝 Journal</h3>
              <p>Write daily reflections and track your emotions</p>
            </div>
            <div class="feature">
              <h3>📊 Insights</h3>
              <p>Get AI-powered insights about your emotional patterns</p>
            </div>
            <div class="feature">
              <h3>🎯 Resources</h3>
              <p>Access mental health resources and support</p>
            </div>
          </div>
          
          <div style="text-align: center;">
            <a href="${loginUrl}" class="button">Get Started</a>
          </div>
          
          <hr>
          <p><strong>Tips to get started:</strong></p>
          <ul>
            <li>Write your first reflection today</li>
            <li>Check your dashboard for emotional trends</li>
            <li>Explore mental health resources</li>
          </ul>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Empathica. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  const text = `
    Welcome to Empathica!
    
    Hello ${userName || 'there'},
    
    Thank you for joining Empathica, your AI-powered emotional wellness companion.
    
    Get started by:
    1. Writing your first reflection
    2. Checking your dashboard for emotional trends
    3. Exploring mental health resources
    
    Login here: ${loginUrl}
  `;
  
  return await sendEmail({
    email,
    subject: 'Welcome to Empathica!',
    text,
    html
  });
};

// Send weekly insight digest
const sendWeeklyDigest = async (email, userName, stats, insights) => {
  const dashboardUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/dashboard`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4f46e5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .stats { display: flex; gap: 10px; margin: 20px 0; }
        .stat { flex: 1; text-align: center; padding: 15px; background: white; border-radius: 8px; }
        .stat-number { font-size: 24px; font-weight: bold; color: #4f46e5; }
        .insight { background: white; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #4f46e5; }
        .button { display: inline-block; background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #6b7280; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Your Weekly Insight Digest</h1>
        </div>
        <div class="content">
          <h2>Hello ${userName || 'User'}! 👋</h2>
          <p>Here's your emotional wellness summary for this week.</p>
          
          <div class="stats">
            <div class="stat">
              <div class="stat-number">${stats.reflections || 0}</div>
              <div>Reflections</div>
            </div>
            <div class="stat">
              <div class="stat-number">${stats.streak || 0}</div>
              <div>Day Streak</div>
            </div>
            <div class="stat">
              <div class="stat-number">${stats.dominantEmotion || 'Neutral'}</div>
              <div>Dominant Emotion</div>
            </div>
          </div>
          
          <h3>✨ Top Insights This Week</h3>
          ${insights.slice(0, 3).map(insight => `
            <div class="insight">
              <strong>${insight.title}</strong>
              <p>${insight.content}</p>
            </div>
          `).join('')}
          
          <div style="text-align: center;">
            <a href="${dashboardUrl}" class="button">View Full Dashboard</a>
          </div>
        </div>
        <div class="footer">
          <p>You're receiving this because you subscribed to weekly insights.</p>
          <p><a href="${process.env.CLIENT_URL}/profile/notifications">Manage preferences</a></p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  return await sendEmail({
    email,
    subject: 'Your Empathica Weekly Digest',
    text: `Weekly summary: ${stats.reflections} reflections, ${stats.streak} day streak`,
    html
  });
};

// Send data export notification
const sendDataExportEmail = async (email, userName, exportUrl) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #4f46e5; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .button { display: inline-block; background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #6b7280; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Your Data Export is Ready</h1>
        </div>
        <div class="content">
          <h2>Hello ${userName || 'User'},</h2>
          <p>Your Empathica data export has been prepared and is ready for download.</p>
          
          <div style="text-align: center;">
            <a href="${exportUrl}" class="button">Download Your Data</a>
          </div>
          
          <p>This link will expire in 24 hours for security reasons.</p>
          <p>If you didn't request this export, please contact support immediately.</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Empathica. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  return await sendEmail({
    email,
    subject: 'Your Empathica Data Export is Ready',
    text: `Your data export is ready. Download it here: ${exportUrl}`,
    html
  });
};

module.exports = {
  sendEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
  sendWeeklyDigest,
  sendDataExportEmail
};