import emailjs from '@emailjs/browser';

// Initialize EmailJS with your public key
emailjs.init(process.env.REACT_APP_EMAILJS_PUBLIC_KEY);

/**
 * Send email notification to authority when new issue is reported
 * @param {Object} issue - The issue object from Firestore
 * @returns {Promise}
 */
export const sendNewIssueEmail = async (issue) => {
  try {
    const authorityEmail = process.env.REACT_APP_AUTHORITY_EMAIL;
    
    const templateParams = {
      to_email: authorityEmail,
      issue_category: issue.category,
      issue_description: issue.description,
      issue_location: issue.location_name || `${issue.location.latitude.toFixed(4)}, ${issue.location.longitude.toFixed(4)}`,
      reporter_name: issue.displayName || 'Anonymous',
      reporter_email: issue.userEmail,
      issue_id: issue.id,
      issue_link: `${window.location.origin}/issue/${issue.id}`,
      timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    };

    const response = await emailjs.send(
      process.env.REACT_APP_EMAILJS_SERVICE_ID,
      process.env.REACT_APP_EMAILJS_TEMPLATE_ID,
      templateParams
    );

    console.log('New issue email sent:', response.status);
    return response;
  } catch (error) {
    console.error('Error sending new issue email:', error);
    throw error;
  }
};

/**
 * Send email notification to authority when issue reaches 10 upvotes
 * @param {Object} issue - The issue object from Firestore
 * @returns {Promise}
 */
// DISABLED – kept for possible future use, but not called anywhere
// export const sendUpvoteThresholdEmail = async (issue) => {
//   try {
//     const authorityEmail = process.env.REACT_APP_AUTHORITY_EMAIL;
//     
//     const templateParams = {
//       to_email: authorityEmail,
//       issue_category: issue.category,
//       issue_description: issue.description,
//       issue_location: issue.location_name || `${issue.location.latitude.toFixed(4)}, ${issue.location.longitude.toFixed(4)}`,
//       upvote_count: issue.upvotes,
//       reporter_name: issue.displayName || 'Anonymous',
//       reporter_email: issue.userEmail,
//       issue_id: issue.id,
//       issue_link: `${window.location.origin}/issue/${issue.id}`,
//       timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
//     };
//
//     const response = await emailjs.send(
//       process.env.REACT_APP_EMAILJS_SERVICE_ID,
//       process.env.REACT_APP_EMAILJS_UPVOTE_TEMPLATE_ID,
//       templateParams
//     );
//
//     console.log('Upvote threshold email sent:', response.status);
//     return response;
//   } catch (error) {
//     console.error('Error sending upvote threshold email:', error);
//     throw error;
//   }
// };