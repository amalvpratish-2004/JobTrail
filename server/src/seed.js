if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to seed demo data in production.');
  process.exitCode = 1;
} else {
  const env = require('./config/env');

  if (env.NODE_ENV === 'production') {
    console.error('Refusing to seed demo data in production.');
    process.exitCode = 1;
  } else {
    const mongoose = require('mongoose');
    const connectDB = require('./config/db');
    const User = require('./models/User');
    const Application = require('./models/Application');

    const DEMO_EMAIL = 'demo@jobtrail.dev';
    const DEMO_PASSWORD = 'Passw0rd123';
    const DAY_MS = 24 * 60 * 60 * 1000;

    async function seed() {
      await connectDB();

      const existingDemoUser = await User.findOne({ email: DEMO_EMAIL });
      if (existingDemoUser) {
        await Application.deleteMany({ user: existingDemoUser._id });
        await User.deleteOne({ _id: existingDemoUser._id, email: DEMO_EMAIL });
      }

      const passwordHash = await User.hashPassword(DEMO_PASSWORD);
      const demoUser = await User.create({
        name: 'Demo User',
        email: DEMO_EMAIL,
        passwordHash,
      });

      const applications = [
        { company: 'Juniper Works', role: 'Frontend Developer', status: 'wishlist', location: 'Remote', salary: 95000, jobUrl: 'https://jobs.example.com/juniper-frontend', notes: 'Review the product portfolio.' },
        { company: 'Copperline Studio', role: 'Software Engineer', status: 'wishlist', location: 'Bengaluru' },
        { company: 'Brightpath Analytics', role: 'Full Stack Engineer', status: 'applied', location: 'Bengaluru', salary: 145000, appliedDaysAgo: 4, followUpDaysAgo: 2, notes: 'Applied through the company careers page.' },
        { company: 'Moss Harbor Tech', role: 'Backend Developer', status: 'applied', location: 'Remote', salary: 125000, appliedDaysAgo: 9, jobUrl: 'https://jobs.example.com/moss-harbor-backend' },
        { company: 'Cedar Peak Systems', role: 'Frontend Developer', status: 'applied', location: 'Kochi', appliedDaysAgo: 17, notes: 'Reached out to a former colleague.' },
        { company: 'Silverfern Digital', role: 'Software Engineer', status: 'applied', location: 'Bengaluru', salary: 110000, appliedDaysAgo: 28 },
        { company: 'Bluevale Health', role: 'Full Stack Engineer', status: 'interview', location: 'Remote', salary: 150000, appliedDaysAgo: 7, followUpDaysAgo: 3, notes: 'Technical interview completed.' },
        { company: 'Redwood Orbit', role: 'Backend Developer', status: 'interview', location: 'Kochi', appliedDaysAgo: 15, jobUrl: 'https://jobs.example.com/redwood-orbit-backend' },
        { company: 'Willowstone Labs', role: 'Frontend Developer', status: 'interview', location: 'Bengaluru', salary: 135000, appliedDaysAgo: 22 },
        { company: 'Sunward Robotics', role: 'Software Engineer', status: 'offer', location: 'Remote', salary: 165000, appliedDaysAgo: 12, notes: 'Offer received; reviewing details.' },
        { company: 'Cloudberry Systems', role: 'Full Stack Engineer', status: 'rejected', location: 'Kochi', appliedDaysAgo: 31 },
        { company: 'Maple Bridge Software', role: 'Backend Developer', status: 'rejected', location: 'Remote', appliedDaysAgo: 40, salary: 118000 },
      ].map(({ appliedDaysAgo, followUpDaysAgo, ...application }) => ({
        ...application,
        user: demoUser._id,
        ...(appliedDaysAgo !== undefined && { appliedDate: new Date(Date.now() - appliedDaysAgo * DAY_MS) }),
        ...(followUpDaysAgo !== undefined && { followUpDate: new Date(Date.now() - followUpDaysAgo * DAY_MS) }),
      }));

      const createdApplications = await Application.insertMany(applications);

      console.log(`Created 1 demo user and ${createdApplications.length} applications.`);
      console.log(`Demo login: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
    }

    seed()
      .catch((error) => {
        console.error('Failed to seed demo data:', error);
        process.exitCode = 1;
      })
      .finally(async () => {
        await mongoose.disconnect();
      });
  }
}
