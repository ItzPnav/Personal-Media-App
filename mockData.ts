
import { FileItem } from './types';

// sample data used during development; production builds start with just the root folder
export const MOCK_FILES: FileItem[] = [
  { id: 'root', name: 'Home', type: 'folder', path: '/', parentId: null },
  { id: 'docs', name: 'Documents', type: 'folder', path: '/docs', parentId: 'root' },
  { id: 'media', name: 'Media', type: 'folder', path: '/media', parentId: 'root' },
  { id: 'photos', name: 'Photos', type: 'folder', path: '/media/photos', parentId: 'media' },
  { id: 'vids', name: 'Videos', type: 'folder', path: '/media/videos', parentId: 'media' },
  
  // Documents
  { 
    id: 'resume', 
    name: 'Software_Engineer_Resume.pdf', 
    type: 'pdf', 
    path: '/docs/resume.pdf', 
    parentId: 'docs', 
    size: '1.2 MB', 
    modified: 'Oct 12, 2023',
    owner: 'Alex Rivers',
    location: 'Cloud Storage',
    url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
  },
  { 
    id: 'report', 
    name: 'Quarterly_Report_2024.pdf', 
    type: 'pdf', 
    path: '/docs/report.pdf', 
    parentId: 'docs', 
    size: '4.5 MB', 
    modified: 'Jan 05, 2024',
    owner: 'Finance Team',
    location: 'Secure Vault',
    url: 'https://www.adobe.com/support/products/enterprise/knowledgecenter/pdfs/acrobat_kit_inst.pdf'
  },

  // Photos
  { 
    id: 'img1', 
    name: 'Mountain_Sunrise.jpg', 
    type: 'image', 
    path: '/media/photos/mountain.jpg', 
    parentId: 'photos', 
    size: '2.4 MB', 
    modified: 'Dec 22, 2023',
    dimensions: '4000 x 3000',
    owner: 'Alex Rivers',
    url: 'https://picsum.photos/id/10/1200/800',
    thumbnail: 'https://picsum.photos/id/10/200/200'
  },
  { 
    id: 'img2', 
    name: 'Office_Setup.png', 
    type: 'image', 
    path: '/media/photos/setup.png', 
    parentId: 'photos', 
    size: '5.1 MB', 
    modified: 'Feb 14, 2024',
    dimensions: '1920 x 1080',
    owner: 'Alex Rivers',
    url: 'https://picsum.photos/id/2/1200/800',
    thumbnail: 'https://picsum.photos/id/2/200/200'
  },
  { 
    id: 'gif1', 
    name: 'Happy_Dance.gif', 
    type: 'gif', 
    path: '/media/photos/dance.gif', 
    parentId: 'photos', 
    size: '800 KB', 
    modified: 'Mar 01, 2024',
    dimensions: '480 x 480',
    url: 'https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJqZndwZXZqN2R5Mng5eGd4eGd4eGd4eGd4eGd4eGd4eGd4eGd4eCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWRnZmlmJmN0PWc/3o7TKVUn7iM8FMEU24/giphy.gif'
  },

  // Videos
  { 
    id: 'vid1', 
    name: 'Product_Demo.mp4', 
    type: 'video', 
    path: '/media/videos/demo.mp4', 
    parentId: 'vids', 
    size: '45.2 MB', 
    modified: 'Jan 20, 2024',
    dimensions: '1920 x 1080',
    owner: 'Design Dept',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
  },
  { 
    id: 'vid2', 
    name: 'Nature_Cinematic.webm', 
    type: 'video', 
    path: '/media/videos/nature.webm', 
    parentId: 'vids', 
    size: '12.8 MB', 
    modified: 'Nov 15, 2023',
    dimensions: '1280 x 720',
    owner: 'Content Team',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4'
  },
];
