/**
 * CENTRAL SCHOOL CONFIGURATION FILE
 * ---------------------------------------------------------------------------
 * Administrators can update school branding, flyer contact details, WhatsApp
 * settings, academic programmes, and campus photographs in this single file.
 */

export interface AcademicProgramme {
  id: string;
  title: string;
  shortLabel: string;
  description: string;
  image: string;
  imageAlt: string;
  ageRange: string;
  highlights: string[];
  curriculumFocus: string;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  category:
    | 'Classroom activities'
    | 'Teaching and learning'
    | 'Students participating in school activities'
    | 'School environment'
    | 'Group learning'
    | 'Student achievements';
  isSamplePlaceholder: boolean;
}

export interface WhyChooseUsItem {
  number: string;
  title: string;
  description: string;
  iconName: 'Award' | 'Users' | 'Building2' | 'HeartHandshake' | 'ShieldCheck';
}

export const schoolConfig = {
  identity: {
    name: 'Pedal Prestige School',
    shortName: 'Pedal Prestige',
    tagline: 'Learn. Excel and Lead.',
    region: 'Greater Accra Region, Ghana',
    // Set logoUrl to an uploaded flyer logo path (e.g. '/images/school-logo.png') to override the SVG crest
    logoUrl: 'https://i.imgur.com/ihE5XVD.png' as string,
    copyrightYear: 2026,
  },

  hero: {
    headline: 'Building a Brighter Future Together',
    supportingText:
      'At Pedal Prestige School, we are committed to providing quality education in a safe, supportive and conducive learning environment where every child can learn, grow and excel.',
    image: '/src/assets/images/hero_ghana_students_1796346364681.jpg',
    imageAlt:
      'Representative sample photograph of Ghanaian schoolchildren in navy and gold uniforms walking on a school courtyard',
  },

  about: {
    heading: 'About Pedal Prestige School',
    description:
      'Pedal Prestige School is committed to academic excellence and the holistic development of every learner. We believe in providing quality education while nurturing students academically, morally and socially. Our goal is to develop confident, responsible and knowledgeable individuals prepared for a brighter future.',
    image: '/src/assets/images/about_campus_classroom_1796346364272.jpg',
    imageAlt:
      'Representative sample photograph of an experienced teacher guiding Ghanaian primary pupils inside a modern classroom',
    imageCaption:
      'Representative classroom photograph — replaceable with verified school imagery in src/config/schoolConfig.ts.',
    pillars: [
      'Quality education.',
      'Experienced and caring teachers.',
      'Modern learning environment.',
      'Holistic student development.',
      'Safe and conducive atmosphere.',
    ],
    administrator: {
      role: 'Administrator of the School',
      schoolLabel: 'Pedal Prestige School',
      image: 'https://i.imgur.com/HM7DLhn.png',
      imageAlt: 'Administrator of Pedal Prestige School',
      message:
        'At Pedal Prestige School, we welcome every child into a disciplined, caring, and inspiring learning community where strong foundations are built for lifelong excellence.',
    },
  },

  programmes: [
    {
      id: 'kindergarten-primary',
      title: 'KINDERGARTEN & PRIMARY',
      shortLabel: 'Early Years & Primary',
      description:
        'Building strong educational foundations through engaging learning experiences, creativity and personal development.',
      image: '/src/assets/images/programme_kindergarten_primary_1796346364364.jpg',
      imageAlt:
        'Representative sample photograph of Ghanaian kindergarten and primary pupils engaged in creative hands-on learning',
      ageRange: 'Early Childhood & Primary Foundation',
      curriculumFocus:
        'Literacy, numeracy, phonics, creative arts, moral values, and guided social discovery designed to nurture curiosity and confidence from day one.',
      highlights: [
        'Child-centred classrooms with attentive teacher supervision',
        'Strong literacy, numeracy, and reading comprehension foundations',
        'Creative play, storytelling, and early character development',
        'Safe, welcoming facilities tailored for young learners',
      ],
    },
    {
      id: 'junior-high-school',
      title: 'JUNIOR HIGH SCHOOL (JHS)',
      shortLabel: 'Junior High School',
      description:
        "Developing students' knowledge, confidence and academic abilities while preparing them for future educational opportunities.",
      image: '/src/assets/images/programme_jhs_science_1796346364719.jpg',
      imageAlt:
        'Representative sample photograph of Ghanaian Junior High School students collaborating over science activities',
      ageRange: 'JHS 1 – JHS 3',
      curriculumFocus:
        'Structured preparation across core subjects, integrated science, mathematics, languages, and critical thinking to build readiness for national assessments and future academic opportunities.',
      highlights: [
        'Focused subject instruction led by experienced educators',
        'Practical laboratory, project, and collaborative group learning',
        'Consistent academic mentoring and moral guidance',
        'Strong academic preparation for BECE and next-stage progression',
      ],
    },
  ] as AcademicProgramme[],

  whyChooseUs: {
    sectionHeading: 'Why Choose Us?',
    headline: 'A Hub for Academic Excellence',
    items: [
      {
        number: '01',
        title: 'Quality Education',
        description:
          'Structured, high-standard instruction designed to build strong conceptual mastery and lasting academic confidence.',
        iconName: 'Award',
      },
      {
        number: '02',
        title: 'Experienced & Caring Teachers',
        description:
          'Dedicated educators who combine subject expertise with attentive pastoral care for every learner.',
        iconName: 'Users',
      },
      {
        number: '03',
        title: 'Modern Learning Environment',
        description:
          'Clean, well-organised classrooms and study spaces thoughtfully arranged for active teaching and learning.',
        iconName: 'Building2',
      },
      {
        number: '04',
        title: 'Holistic Development (Academic, Moral & Social)',
        description:
          'Balanced formation that nurtures intellectual achievement alongside integrity, discipline, and social responsibility.',
        iconName: 'HeartHandshake',
      },
      {
        number: '05',
        title: 'Safe and Conducive Atmosphere',
        description:
          'A secure, calm, and supportive campus culture where parents have peace of mind and students thrive.',
        iconName: 'ShieldCheck',
      },
    ] as WhyChooseUsItem[],
  },

  gallery: {
    heading: 'Life at Pedal Prestige School',
    disclaimer:
      'Note: The images displayed below are representative sample school photographs for layout demonstration. School administrators can easily replace them with verified photos of Pedal Prestige School in src/config/schoolConfig.ts.',
    categories: [
      'All',
      'Classroom activities',
      'Teaching and learning',
      'Students participating in school activities',
      'School environment',
      'Group learning',
      'Student achievements',
    ] as const,
    items: [
      {
        id: 'gal-1',
        src: '/src/assets/images/programme_kindergarten_primary_1796346364364.jpg',
        alt: 'Young learners engaged in tactile classroom building and reading activities',
        caption: 'Hands-on early years discovery and collaborative table work.',
        category: 'Classroom activities',
        isSamplePlaceholder: true,
      },
      {
        id: 'gal-2',
        src: '/src/assets/images/about_campus_classroom_1796346364272.jpg',
        alt: 'Teacher guiding primary students during an interactive lesson',
        caption: 'Dedicated teacher mentorship and interactive classroom instruction.',
        category: 'Teaching and learning',
        isSamplePlaceholder: true,
      },
      {
        id: 'gal-3',
        src: '/src/assets/images/hero_ghana_students_1796346364681.jpg',
        alt: 'Students walking together across the school courtyard in uniform',
        caption: 'Students arriving and participating together in daily campus life.',
        category: 'Students participating in school activities',
        isSamplePlaceholder: true,
      },
      {
        id: 'gal-4',
        src: '/src/assets/images/gallery_campus_environment_1796346366147.jpg',
        alt: 'Clean sunlit school campus courtyard with shaded walkways and greenery',
        caption: 'Safe, clean, and conducive school campus environment.',
        category: 'School environment',
        isSamplePlaceholder: true,
      },
      {
        id: 'gal-5',
        src: '/src/assets/images/programme_jhs_science_1796346364719.jpg',
        alt: 'Junior High School students collaborating around science equipment',
        caption: 'Peer collaboration and guided science practical sessions.',
        category: 'Group learning',
        isSamplePlaceholder: true,
      },
      {
        id: 'gal-6',
        src: '/src/assets/images/about_campus_classroom_1796346364272.jpg',
        alt: 'Pupils demonstrating focus and achievement during guided classroom lessons',
        caption: 'Focused study discipline, classroom excellence, and student growth.',
        category: 'Student achievements',
        isSamplePlaceholder: true,
      },
    ] as GalleryPhoto[],
  },

  contact: {
    heading: 'Get in Touch With Us',
    // IMPORTANT: Flyer details are marked unverified until confirmed by Pedal Prestige School administration.
    isFlyerDetailsVerified: false,
    verificationNotice:
      'Contact details below are taken from the supplied school flyer and are treated as unverified until officially confirmed by Pedal Prestige School.',
    location: '52 Kote Street, Omanjor / Sowutuom, Accra (JPP5+GF5)',
    plusCode: 'JPP5+GF5',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=52+Kote+Street%2C+Omanjor+Sowutuom%2C+Accra+JPP5%2BGF5',
    mapPlaceholderNote:
      'Tap anywhere on this map card to open directions to Pedal Prestige School in Google Maps.',
    phones: [
      { display: '0530443862', tel: '+233530443862' },
      { display: '0592333458', tel: '+233592333458' },
    ],
    email: 'pedalprestige@gmail.com',
    adminNotificationEmail: 'pedalprestige@gmail.com',
    formspreeEndpoint: 'https://formspree.io/f/xoewanqo',
    facebook: {
      name: 'Pedal Prestige School',
      // Replace with exact verified Facebook Page URL when provided
      url: 'https://www.facebook.com/search/top?q=Pedal%20Prestige%20School',
    },
    whatsapp: {
      // Do NOT assume a flyer phone number is a WhatsApp number until confirmed.
      // Enter international digits without '+' once confirmed (e.g., '233501234567') and set isConfigured: true.
      phoneNumber: '233592333458',
      isConfigured: true,
      prefilledMessage:
        'Hello Pedal Prestige School. I would like to make an enquiry about your school.',
    },
    enquiryTypes: [
      'General Enquiry',
      'Admission Enquiry',
      'Academic Information',
      'School Fees',
      'Other',
    ] as const,
  },
} as const;
