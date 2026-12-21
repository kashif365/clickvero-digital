/*
 | Legal pages: Privacy Policy, Terms & Conditions, and Refund & Return Policy.
 | Each policy is a list of sections; a section can have paragraphs and/or a
 | bulleted list. Rendered by pages/Legal.jsx. The contact section is added by
 | the page itself so it always shows the current site email from settings.
 */

const BRAND = 'Affordable Digital Marketing Services';

export const legalPages = {
    privacy: {
        path: '/privacy-policy',
        title: 'Privacy',
        accent: 'Policy',
        effective: 'November 2, 2026',
        summary: 'How we collect, use, and protect your personal information.',
        intro: [
            `At ${BRAND}, we value your privacy and respect your personal information. This Privacy Policy explains how we collect, use, and protect your information when you use our website.`,
        ],
        sections: [
            {
                heading: 'Information We Collect',
                paragraphs: [
                    'We may collect personal information such as your name, email address, phone number, and other details when you contact us, subscribe to our newsletter, or use our services.',
                ],
            },
            {
                heading: 'How We Use Your Information',
                paragraphs: ['We use your information to:'],
                items: [
                    'Provide and improve our digital marketing services.',
                    'Respond to your questions and inquiries.',
                    'Send updates, offers, and marketing communications.',
                    "Improve our website's performance and user experience.",
                ],
            },
            {
                heading: 'Cookies',
                paragraphs: [
                    'We may use cookies and similar technologies on our website to improve your experience and better understand how visitors use our site.',
                ],
            },
            {
                heading: 'Third-Party Services',
                paragraphs: [
                    'We may use third-party tools such as Google Analytics and advertising platforms. These services may collect information in accordance with their own privacy policies.',
                ],
            },
            {
                heading: 'Data Protection',
                paragraphs: ['We use reasonable measures to protect your personal data from unauthorized access, use, or disclosure.'],
            },
        ],
        contact: 'If you have any questions about this Privacy Policy, please contact us.',
        closing: ['By using our website, you agree to this Privacy Policy.'],
    },

    terms: {
        path: '/terms-and-conditions',
        title: 'Terms &',
        accent: 'Conditions',
        effective: null,
        summary: 'The terms that apply when you use our website and services.',
        intro: [`Welcome to ${BRAND}! By accessing and using our website, you agree to comply with the following Terms & Conditions.`],
        sections: [
            {
                heading: 'Use of Website',
                paragraphs: [
                    'You agree to use our website only for lawful purposes. You must not engage in any activity that may harm, disrupt, or negatively affect our website or services.',
                ],
            },
            {
                heading: 'Our Services',
                paragraphs: [
                    `${BRAND} provides digital marketing services, including SEO, social media marketing, content marketing, online advertising, and other related services. Results may vary depending on market conditions and client requirements.`,
                ],
            },
            {
                heading: 'Intellectual Property',
                paragraphs: [
                    `All website content, logos, graphics, text, and designs are the property of ${BRAND} unless otherwise stated. Unauthorized copying or distribution is prohibited.`,
                ],
            },
            {
                heading: 'Payments and Refunds',
                paragraphs: [
                    'Clients must follow the agreed payment terms for purchased services. Refunds, if applicable, are handled according to our Refund & Return Policy.',
                ],
                link: { to: '/refund-policy', label: 'Read our Refund & Return Policy' },
            },
            {
                heading: 'Limitation of Liability',
                paragraphs: [`${BRAND} is not responsible for any direct or indirect losses resulting from the use of our website or services.`],
            },
            {
                heading: 'Privacy',
                paragraphs: ['We respect your privacy. Any personal information you share with us is handled according to our Privacy Policy.'],
                link: { to: '/privacy-policy', label: 'Read our Privacy Policy' },
            },
            {
                heading: 'Changes to Terms',
                paragraphs: ['We reserve the right to update these Terms & Conditions at any time.'],
            },
        ],
        contact: 'For any questions regarding these Terms & Conditions, please contact us.',
        closing: [`Thank you for choosing ${BRAND}!`],
    },

    refund: {
        path: '/refund-policy',
        title: 'Refund &',
        accent: 'Return Policy',
        effective: 'November 2, 2026',
        summary: 'Refunds, cancellations, and how we handle service issues.',
        intro: [
            `Welcome to ${BRAND}. We value our customers and strive to provide high-quality digital marketing services, and customer satisfaction is our priority. This Refund & Return Policy explains the terms regarding refunds, cancellations, and service-related issues.`,
        ],
        sections: [
            {
                heading: 'Our Services',
                paragraphs: [`${BRAND} provides digital marketing and online services, including:`],
                items: [
                    'Search Engine Optimization (SEO)',
                    'Social Media Marketing (SMM)',
                    'Website Design and Development',
                    'Content Marketing',
                    'Google Ads and Paid Advertising',
                    'Graphic Design',
                    'Branding and Digital Consultancy',
                ],
            },
            {
                heading: 'Refund Policy',
                paragraphs: ['Because our services are digital and often involve customized work, refunds are subject to the following conditions:'],
                items: [
                    'Refund requests must be submitted within 7 days of the initial payment.',
                    'A full refund may be considered if work has not yet started.',
                    'If work has already started, the refund amount will depend on the work completed and resources used.',
                    'Once a project has been completed and delivered, refunds will generally not be available.',
                    'Any approved refund will be processed through the original payment method whenever possible.',
                ],
            },
            {
                heading: 'Non-Refundable Services',
                paragraphs: ['The following services and expenses are generally non-refundable:'],
                items: [
                    'Completed digital marketing projects.',
                    'SEO work and optimization already performed.',
                    'Advertising budgets paid to third-party platforms such as Google or Meta.',
                    'Domain registration and hosting charges.',
                    'Purchased software, subscriptions, and third-party tools.',
                    'Custom designs, content, and other completed digital deliverables.',
                ],
            },
            {
                heading: 'Cancellation Policy',
                paragraphs: ['You may request cancellation of an ongoing project by contacting us.'],
                items: [
                    'Cancellation requests must be submitted in writing.',
                    'If the project has not started, a refund may be considered.',
                    'If work is already in progress, charges may apply for the work completed.',
                    'Any remaining refundable balance will be calculated after deducting applicable costs.',
                ],
            },
            {
                heading: 'Service Issues and Revisions',
                paragraphs: [
                    'If you are not satisfied with our services, please contact us with details of the issue.',
                    'We will review your concerns and make reasonable efforts to resolve the problem. Where applicable, we may offer revisions, corrections, or alternative solutions according to the agreed project scope.',
                ],
            },
            {
                heading: 'Refund Processing Time',
                paragraphs: [
                    'Once a refund request is approved, we aim to process it within 7–14 business days.',
                    'The time it takes for the refund to appear in your account may depend on your bank or payment service provider.',
                ],
            },
            {
                heading: 'Third-Party Services',
                paragraphs: [
                    `${BRAND} may use third-party platforms and tools to deliver services. We are not responsible for refund decisions, service interruptions, or charges imposed directly by third-party providers.`,
                ],
            },
            {
                heading: 'Changes to This Policy',
                paragraphs: [
                    `${BRAND} reserves the right to update or modify this Refund & Return Policy at any time. Any changes will be published on this page with an updated effective date.`,
                ],
            },
        ],
        contact: 'If you have any questions about our Refund & Return Policy or would like to request a refund, please contact us.',
        closing: [`We appreciate your trust in ${BRAND} and look forward to providing you with reliable digital marketing services. Thank you for choosing ${BRAND}!`],
    },
};

/** Footer and cross-links between the policies. */
export const legalLinks = [
    { to: legalPages.privacy.path, label: 'Privacy Policy' },
    { to: legalPages.terms.path, label: 'Terms & Conditions' },
    { to: legalPages.refund.path, label: 'Refund Policy' },
];
