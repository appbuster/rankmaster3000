import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

const prisma = new PrismaClient();

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

function randomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

const searchEngines = ['GOOGLE', 'BING', 'YAHOO'];
const devices = ['DESKTOP', 'MOBILE', 'TABLET'];
const reportTypes = ['WEEKLY', 'MONTHLY', 'CUSTOM'];
const alertTypes = ['RANKING_DROP', 'RANKING_RISE', 'OUT_OF_TOP_10'];

const seoKeywords = [
  'digital marketing', 'SEO services', 'content marketing', 'social media marketing',
  'web development', 'e-commerce', 'online store', 'mobile app development',
  'cloud computing', 'artificial intelligence', 'machine learning', 'data analytics',
  'cybersecurity', 'blockchain', 'cryptocurrency', 'fintech solutions',
  'healthcare technology', 'telemedicine', 'fitness apps', 'nutrition consulting',
  'travel booking', 'hotel reservation', 'flight deals', 'vacation packages',
  'real estate', 'property management', 'home renovation', 'interior design',
  'legal services', 'law firm', 'business consulting', 'financial planning',
  'education technology', 'online courses', 'language learning', 'coding bootcamp',
  'restaurant delivery', 'food ordering', 'meal planning', 'recipe app',
  'fashion retail', 'clothing store', 'jewelry design', 'beauty products',
  'automotive repair', 'car dealership', 'insurance quotes', 'loan services'
];

const domains = [
  'example.com', 'demo-site.net', 'test-business.org', 'sample-store.com',
  'mock-agency.io', 'prototype-app.dev', 'trial-platform.co', 'beta-service.ai'
];

const competitorDomains = [
  'competitor1.com', 'rival-business.net', 'market-leader.org', 'industry-giant.com',
  'top-performer.io', 'established-brand.co', 'major-player.biz', 'dominant-force.net',
  'key-competitor.com', 'strong-rival.org', 'market-challenger.io', 'big-competitor.co',
  'industry-leader.net', 'main-rival.com', 'competition-a.org', 'competitor-b.biz'
];

const locations = [
  'New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Phoenix, AZ',
  'Philadelphia, PA', 'San Antonio, TX', 'San Diego, CA', 'Dallas, TX', 'San Jose, CA',
  'Austin, TX', 'Jacksonville, FL', 'Fort Worth, TX', 'Columbus, OH', 'Charlotte, NC',
  'San Francisco, CA', 'Indianapolis, IN', 'Seattle, WA', 'Denver, CO', 'Washington, DC'
];

const serpFeatures = [
  'Featured Snippet', 'Knowledge Panel', 'Local Pack', 'Image Pack', 'Video Results',
  'Shopping Results', 'People Also Ask', 'Related Searches', 'Site Links', 'Reviews'
];

async function main() {
  console.log('🌱 Starting seed...');

  // Create users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const memberPassword = await bcrypt.hash('member123', 10);

  const admin = await prisma.user.create({
    data: {
      id: randomUUID(),
      email: 'admin@demo.com',
      name: 'Admin User',
      createdAt: randomDate(new Date('2023-01-01'), new Date('2023-06-01')),
      lastLoginAt: randomDate(new Date('2024-01-01'), new Date()),
      isActive: true,
    },
  });

  const member = await prisma.user.create({
    data: {
      id: randomUUID(),
      email: 'member@demo.com',
      name: 'Member User',
      createdAt: randomDate(new Date('2023-06-01'), new Date('2023-12-01')),
      lastLoginAt: randomDate(new Date('2024-01-01'), new Date()),
      isActive: true,
    },
  });

  const users = [admin, member];

  // Create additional users
  for (let i = 3; i <= 27; i++) {
    await prisma.user.create({
      data: {
        id: randomUUID(),
        email: `user${i}@demo.com`,
        name: `User ${i}`,
        createdAt: randomDate(new Date('2023-01-01'), new Date()),
        lastLoginAt: Math.random() > 0.3 ? randomDate(new Date('2024-01-01'), new Date()) : null,
        isActive: Math.random() > 0.1,
      },
    });
  }

  // Create projects
  const projects = [];
  for (let i = 0; i < 30; i++) {
    const project = await prisma.project.create({
      data: {
        id: randomUUID(),
        name: `Project ${i + 1}`,
        domain: randomElement(domains),
        description: `Demo project ${i + 1} for SEO tracking and analysis`,
        createdAt: randomDate(new Date('2023-01-01'), new Date()),
        isActive: Math.random() > 0.1,
        userId: randomElement(users).id,
      },
    });
    projects.push(project);
  }

  // Create keywords
  const keywords = [];
  for (let i = 0; i < 100; i++) {
    const keyword = await prisma.keyword.create({
      data: {
        id: randomUUID(),
        term: randomElement(seoKeywords),
        searchEngine: randomElement(searchEngines),
        location: Math.random() > 0.3 ? randomElement(locations) : null,
        device: randomElement(devices),
        createdAt: randomDate(new Date('2023-01-01'), new Date()),
        isActive: Math.random() > 0.1,
        projectId: randomElement(projects).id,
      },
    });
    keywords.push(keyword);
  }

  // Create ranking history
  for (let i = 0; i < 500; i++) {
    await prisma.rankingHistory.create({
      data: {
        id: randomUUID(),
        position: Math.random() > 0.2 ? randomBetween(1, 100) : null,
        url: Math.random() > 0.2 ? `https://${randomElement(domains)}/page-${randomBetween(1, 10)}` : null,
        title: Math.random() > 0.2 ? `SEO Title ${i + 1}` : null,
        description: Math.random() > 0.3 ? `Meta description for ranking result ${i + 1}` : null,
        checkedAt: randomDate(new Date('2023-01-01'), new Date()),
        serpFeatures: Math.random() > 0.5 ? JSON.stringify([randomElement(serpFeatures)]) : null,
        keywordId: randomElement(keywords).id,
      },
    });
  }

  // Create competitors
  const competitors = [];
  for (let i = 0; i < 50; i++) {
    const competitor = await prisma.competitor.create({
      data: {
        id: randomUUID(),
        domain: randomElement(competitorDomains),
        name: `Competitor ${i + 1}`,
        createdAt: randomDate(new Date('2023-01-01'), new Date()),
        isActive: Math.random() > 0.1,
        projectId: randomElement(projects).id,
      },
    });
    competitors.push(competitor);
  }

  // Create competitor rankings
  for (let i = 0; i < 300; i++) {
    await prisma.competitorRanking.create({
      data: {
        id: randomUUID(),
        position: Math.random() > 0.2 ? randomBetween(1, 100) : null,
        url: Math.random() > 0.2 ? `https://${randomElement(competitorDomains)}/page-${randomBetween(1, 10)}` : null,
        checkedAt: randomDate(new Date('2023-01-01'), new Date()),
        competitorId: randomElement(competitors).id,
        keywordId: randomElement(keywords).id,
      },
    });
  }

  // Create reports
  for (let i = 0; i < 40; i++) {
    await prisma.report.create({
      data: {
        id: randomUUID(),
        name: `Report ${i + 1}`,
        type: randomElement(reportTypes),
        config: JSON.stringify({
          includeKeywords: true,
          includeCompetitors: Math.random() > 0.5,
          dateRange: '30d',
          format: 'PDF'
        }),
        createdAt: randomDate(new Date('2023-01-01'), new Date()),
        lastGeneratedAt: Math.random() > 0.3 ? randomDate(new Date('2024-01-01'), new Date()) : null,
        userId: randomElement(users).id,
        projectId: randomElement(projects).id,
      },
    });
  }

  // Create alerts
  for (let i = 0; i < 60; i++) {
    await prisma.alert.create({
      data: {
        id: randomUUID(),
        type: randomElement(alertTypes),
        condition: JSON.stringify({
          threshold: randomBetween(1, 10),
          operator: randomElement(['>', '<', '=']),
          period: '7d'
        }),
        isActive: Math.random() > 0.2,
        lastTriggeredAt: Math.random() > 0.6 ? randomDate(new Date('2024-01-01'), new Date()) : null,
        createdAt: randomDate(new Date('2023-01-01'), new Date()),
        keywordId: randomElement(keywords).id,
      },
    });
  }

  // Create rankings
  for (let i = 0; i < 200; i++) {
    const position = Math.random() > 0.2 ? randomBetween(1, 100) : null;
    const previousPosition = Math.random() > 0.3 ? randomBetween(1, 100) : null;
    
    await prisma.ranking.create({
      data: {
        id: randomUUID(),
        keywordId: randomElement(keywords).id,
        position,
        previousPosition,
        url: Math.random() > 0.2 ? `https://${randomElement(domains)}/page-${randomBetween(1, 10)}` : null,
        searchEngine: randomElement(searchEngines),
        lastChecked: randomDate(new Date('2024-01-01'), new Date()),
        change: position && previousPosition ? position - previousPosition : null,
        isTracked: Math.random() > 0.1,
      },
    });
  }

  console.log('✅ Seed completed successfully!');
  console.log('\n📋 Demo Credentials:');
  console.log('Admin User:');
  console.log('  Email: admin@demo.com');
  console.log('  Password: admin123');
  console.log('\nMember User:');
  console.log('  Email: member@demo.com');
  console.log('  Password: member123');
  console.log('\n📊 Created:');
  console.log(`  - 27 Users`);
  console.log(`  - 30 Projects`);
  console.log(`  - 100 Keywords`);
  console.log(`  - 500 Ranking History records`);
  console.log(`  - 50 Competitors`);
  console.log(`  - 300 Competitor Rankings`);
  console.log(`  - 40 Reports`);
  console.log(`  - 60 Alerts`);
  console.log(`  - 200 Rankings`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });