// Cookie Policy text (from the previous AscendQE site, unchanged).

export type CookiePolicyBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h3'; text: string }
  | { kind: 'list'; items: (string | { term: string; text: string })[] };

interface CookiePolicySection {
  id: string;
  title: string;
  blocks: CookiePolicyBlock[];
  contact?: boolean;
  after?: CookiePolicyBlock[];
}

interface CookiePolicyContent {
  title: string;
  description: string;
  canonicalPath: string;
  lastUpdated: string;
  sections: CookiePolicySection[];
}

export const COOKIE_POLICY: CookiePolicyContent = {
  title: 'Cookie Policy',
  description:
    'Read the AscenexaAI Cookie Policy to understand how we use cookies and similar technologies, and how you can manage your preferences.',
  canonicalPath: '/cookie-policy',
  lastUpdated: '13 November 2026',
  sections: [
    {
      id: 'introduction',
      title: 'Introduction',
      blocks: [
        {
          kind: 'p',
          text: 'AscenexaAI ("we", "our", or "us") uses cookies and similar technologies on its website and digital platforms to provide a secure, reliable, and user-friendly experience.',
        },
        {
          kind: 'p',
          text: 'This Cookie Policy explains what cookies are, how we use them, the types of information they may collect, and the choices available to you when visiting our website or using our services.',
        },
        { kind: 'p', text: 'This policy should be read together with our Privacy Policy.' },
      ],
    },
    {
      id: 'what-are-cookies',
      title: 'What Are Cookies?',
      blocks: [
        {
          kind: 'p',
          text: 'Cookies are small text files stored on your device when you visit a website. They help websites recognize your browser, remember certain preferences, maintain sessions, and improve functionality.',
        },
        {
          kind: 'p',
          text: 'Similar technologies, including browser local storage, may also be used to store information on your device and support website or application functionality.',
        },
      ],
    },
    {
      id: 'how-we-use-cookies',
      title: 'How We Use Cookies',
      blocks: [
        { kind: 'p', text: 'AscenexaAI may use cookies and similar technologies for the following purposes:' },
        { kind: 'h3', text: 'A. Strictly Necessary Cookies' },
        {
          kind: 'p',
          text: 'These cookies are essential for the proper functioning and security of our website and digital services.',
        },
        { kind: 'p', text: 'They may be used to:' },
        {
          kind: 'list',
          items: [
            'Maintain secure user sessions and authentication.',
            'Support account access and workspace functionality.',
            'Protect our website and services against security threats.',
            'Maintain the reliability and availability of our platforms.',
          ],
        },
        {
          kind: 'p',
          text: "These cookies cannot generally be disabled through our website's cookie controls because they are necessary for core functionality.",
        },
        { kind: 'h3', text: 'B. Functional Cookies' },
        { kind: 'p', text: 'Functional cookies help remember your preferences and improve your experience.' },
        { kind: 'p', text: 'They may be used to:' },
        {
          kind: 'list',
          items: [
            'Remember workspace preferences.',
            'Store display and user interface preferences.',
            'Maintain selected settings between visits.',
            'Provide a consistent experience across sessions.',
          ],
        },
        { kind: 'h3', text: 'C. Analytics and Performance Cookies' },
        {
          kind: 'p',
          text: 'If enabled on our website, analytics cookies may help us understand how visitors interact with our website.',
        },
        { kind: 'p', text: 'They may collect information such as:' },
        {
          kind: 'list',
          items: [
            'Pages visited and time spent on pages.',
            'Browser and device information.',
            'Website navigation patterns.',
            'Traffic sources and general website performance.',
          ],
        },
        {
          kind: 'p',
          text: 'This information helps us understand website usage and improve our digital experience. Where required by applicable law, these cookies will only be activated after obtaining your consent.',
        },
        { kind: 'h3', text: 'D. Advertising and Marketing Cookies' },
        /*{
          kind: 'p',
          text: 'AscenexaAI does not use cookies for advertising within the myDiya AI service, as described in its Privacy Policy.',
        },*/
        {
          kind: 'p',
          text: 'If advertising or marketing cookies are introduced on other AscenexaAI websites or services, we will provide appropriate information and obtain consent wherever required by applicable law.',
        },
      ],
    },
    {
      id: 'cookies-in-our-services',
      title: 'Cookies and Local Storage in Our Services',
      blocks: [
        {
          kind: 'p',
          text: 'Our digital platforms may use cookies and browser local storage to support essential functionality, including:',
        },
        {
          kind: 'list',
          items: [
            'Keeping users signed in.',
            'Remembering workspace and display preferences.',
            'Maintaining service security.',
            'Supporting the operation of our platforms.',
          ],
        },
        {
          kind: 'p',
          text: 'These technologies help provide a consistent and secure experience when users access AscenexaAI services.',
        },
      ],
    },
    {
      id: 'third-party-cookies',
      title: 'Third-Party Cookies',
      blocks: [
        {
          kind: 'p',
          text: 'Some website features or services may involve third-party providers, such as analytics, embedded content, or external integrations.',
        },
        {
          kind: 'p',
          text: 'These providers may use their own cookies or similar technologies, subject to their respective privacy and cookie policies.',
        },
        {
          kind: 'p',
          text: 'AscenexaAI does not control cookies placed directly by third-party websites. We encourage users to review the applicable third-party policies.',
        },
      ],
    },
    {
      id: 'managing-preferences',
      title: 'Managing Your Cookie Preferences',
      blocks: [
        {
          kind: 'p',
          text: 'You can manage or restrict cookies through your browser settings. Most browsers allow you to:',
        },
        {
          kind: 'list',
          items: [
            'View cookies stored on your device.',
            'Delete existing cookies.',
            'Block cookies from specific websites.',
            'Block all or selected types of cookies.',
            'Receive notifications when cookies are being stored.',
          ],
        },
        {
          kind: 'p',
          text: 'Please note that disabling strictly necessary cookies may affect website functionality, account access, or certain platform features.',
        },
        {
          kind: 'p',
          text: 'Where a cookie consent mechanism is provided, you can use it to manage your preferences for non-essential cookies.',
        },
      ],
    },
    {
      id: 'data-retention',
      title: 'Data Retention',
      blocks: [
        { kind: 'p', text: 'Cookies may remain on your device for different periods depending on their purpose.' },
        {
          kind: 'list',
          items: [
            { term: 'Session cookies:', text: 'These are generally deleted when you close your browser.' },
            {
              term: 'Persistent cookies:',
              text: 'These remain on your device until they expire or are deleted manually.',
            },
          ],
        },
        {
          kind: 'p',
          text: 'The retention period for information stored through browser local storage may depend on the relevant service functionality and your browser settings.',
        },
      ],
    },
    {
      id: 'data-protection',
      title: 'Data Protection and Privacy',
      blocks: [
        {
          kind: 'p',
          text: 'Information collected through cookies and similar technologies is handled in accordance with our Privacy Policy and applicable data protection requirements.',
        },
        {
          kind: 'p',
          text: 'We take appropriate measures to protect information processed through our website and services.',
        },
        {
          kind: 'p',
          text: 'For more information about how AscenexaAI collects, uses, stores, and protects personal information, please refer to our Privacy Policy.',
        },
      ],
    },
    {
      id: 'updates',
      title: 'Updates to This Cookie Policy',
      blocks: [
        {
          kind: 'p',
          text: 'AscenexaAI may update this Cookie Policy from time to time to reflect changes in our website, technologies, services, or applicable legal requirements.',
        },
        { kind: 'p', text: 'Any updates will be published on this page along with the revised "Last Updated" date.' },
        {
          kind: 'p',
          text: 'We encourage visitors to review this page periodically to stay informed about our cookie practices.',
        },
      ],
    },
    {
      id: 'contact',
      title: 'Contact Us',
      blocks: [
        {
          kind: 'p',
          text: 'If you have any questions, inquiries, or privacy-related requests regarding this Privacy Policy, please reach out to us:',
        },
      ],
      contact: true,
      after: [
        {
          kind: 'p',
          text: 'For privacy-related questions, you may also contact us through the channels listed in our Privacy Policy.',
        },
      ],
    },
  ],
};
