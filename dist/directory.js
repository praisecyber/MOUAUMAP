'use strict';

const centre = [5.4807, 7.5457];
const university = 'https://mouau.edu.ng';
const library = university + '/university-library/';
const academics = 'https://lms.mouau.edu.ng/course/index.php';
const research = university + '/wp-content/uploads/2026/03/MOUAU-RESEARCH-POLICY-AND-PLAN.pdf#page=9';
const venues = 'https://ccss.mouau.edu.ng/event-calendar/';
const campusGuide = 'https://goedu.ng/institutions/universities/federal/abia/michael-okpara-university-of-agriculture/location/';
const colleges = [
  ['CAERSE', 'Agricultural Economics, Rural Sociology and Extension'],
  ['CASAP', 'Animal Science and Animal Production'],
  ['CAFST', 'Applied Food Sciences and Tourism'],
  ['CCSS', 'Crop and Soil Sciences'],
  ['COED', 'Education'],
  ['CEET', 'Engineering and Engineering Technology'],
  ['COLMAS', 'Management Sciences'],
  ['COLNAS', 'Natural and Applied Sciences'],
  ['CNREM', 'Natural Resources and Environmental Management'],
  ['COLPAS', 'Physical and Applied Sciences'],
  ['CVM', 'Veterinary Medicine']
];

function entry(name, category, icon, source, alias = '') {
  return { name, category, icon, source, alias,
    info: 'This directory entry has no confirmed map pin. Search Google Maps by name for location results.' };
}

const places = [
  { name: 'Umudike Main Campus', category: 'Campus', icon: 'M', point: centre,
    info: 'General campus location along the Umuahia–Ikot Ekpene Road.', source: campusGuide },
  entry('Main University Gate', 'Campus', 'G', campusGuide, 'main entrance'),
  entry('Gate Six', 'Campus', 'G', university + '/gallery/', 'Gate 6'),
  entry('Senate Building', 'Campus', 'S', campusGuide),
  ...colleges.map(([code, name]) => entry('College of ' + name, 'Academics', 'A', academics, code)),
  entry('Postgraduate School', 'Academics', 'A', research, 'PG School'),
  entry('School of General Studies', 'Academics', 'A', research, 'SGS'),
  entry('Continuing Education Centre', 'Academics', 'A', 'https://colpas.mouau.edu.ng/continuing-education-centre/', 'CEC'),
  { name: 'University Library', category: 'Libraries', icon: 'L', point: [5.480724, 7.545686],
    approximate: true, info: 'University library and information services. The published coordinates are approximate.',
    source: 'https://www.wikidata.org/wiki/Q109177396' },
  ...colleges.map(([code, name]) => entry(code + ' Library', 'Libraries', 'L', library, name)),
  ...['Old Male Hostel', 'Old Female Hostel', 'IBB Hostel', 'NDDC Hostel', 'Goodluck Ebele Jonathan Hostel'].map(name =>
    entry(name, 'Hostels', 'H', 'https://repository.mouau.edu.ng/works/solid-waste-management-in-university-hostels-in-nigeria-case-study-mouau-7-2')),
  ...['Anyim Pius Anyim Auditorium', 'University Pavilion', 'ICAN Lecture Theatre'].map(name => entry(name, 'Venues', 'V', venues)),
  entry('Student Affairs', 'Services', 'S', university + '/student-affairs/'),
  entry('Registry', 'Services', 'S', university + '/contact-us-registry/'),
  entry('Academic Affairs Unit', 'Services', 'S', 'https://caerse.mouau.edu.ng/academic-affairs-unit/'),
  entry('Bursary', 'Services', 'S', university + '/contact-us-bursary/'),
  entry('Directorate of ICT', 'Services', 'S', university + '/directorate-of-ict/', 'ICT Centre DICT'),
  entry('Physical Planning Unit', 'Services', 'S', 'https://casap.mouau.edu.ng/physical-planning-unit/'),
  entry('University Health Services', 'Health', '+', university + '/health-services/', 'campus clinic medical centre'),
  entry('Veterinary Teaching Hospital', 'Health', '+', research),
  entry('UniPod Innovation Hub', 'Research & Innovation', 'U',
    university + '/wp-content/uploads/2025/05/MOUAU-News-Vol-1.-No-14.pdf#page=3', 'UNDP'),
  entry('Teaching and Research Farms', 'Research & Innovation', 'R', 'https://ccss.mouau.edu.ng/research-training-unit/'),
  ...['MOUAU Extension Centre', 'Centre for Molecular Biosciences and Biotechnology',
    'Centre of Excellence in Root Crops Research and Development', 'Centre for Entrepreneurship Development',
    'Centre for Gender and Child Development'].map(name => entry(name, 'Research & Innovation', 'R', research))
];
