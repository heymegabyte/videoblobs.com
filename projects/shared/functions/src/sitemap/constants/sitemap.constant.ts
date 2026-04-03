import { CategoryArray } from '../../shared/constants/category.constant';

const sitemaps = [
    'sitemap'
];

for (const category of CategoryArray) {
    sitemaps.push(category);
}

export const Sitemaps = sitemaps;

const sitemap = [
    {
        changefreq: 'daily',
        id: [],
        priority: '1.0'
    },
    {
        changefreq: 'weekly',
        id: ['popular'],
        priority: '0.9'
    },
    {
        changefreq: 'always',
        id: ['latest'],
        priority: '0.9'
    },
    {
        changefreq: 'daily',
        id: ['trending'],
        priority: '0.9'
    },
    {
        changefreq: 'weekly',
        id: ['popular'],
        rss: true,
        priority: '0.8'
    },
    {
        changefreq: 'always',
        id: ['latest'],
        rss: true,
        priority: '0.8'
    },
    {
        changefreq: 'daily',
        id: ['trending'],
        rss: true,
        priority: '0.8'
    },
    {
        changefreq: 'yearly',
        id: ['copyright'],
        priority: '1.0'
    },
    {
        changefreq: 'yearly',
        id: ['infringement'],
        priority: '1.0'
    },
    {
        changefreq: 'yearly',
        id: ['privacy'],
        priority: '1.0'
    },
    {
        changefreq: 'yearly',
        id: ['settings', 'general'],
        priority: '0.5'
    },
    {
        changefreq: 'yearly',
        id: ['settings', 'customize'],
        priority: '0.5'
    },
    {
        changefreq: 'yearly',
        id: ['settings', 'security'],
        priority: '0.5'
    },
    {
        changefreq: 'yearly',
        id: ['terms'],
        priority: '1.0'
    },
    {
        changefreq: 'yearly',
        id: ['welcome'],
        priority: '0.5'
    }
];

for (const category of CategoryArray) {
    sitemap.push({
        changefreq: 'weekly',
        id: ['category', category, 'popular'],
        priority: '0.8'
    });
    sitemap.push({
        changefreq: 'always',
        id: ['category', category, 'latest'],
        priority: '0.8'
    });
    sitemap.push({
        changefreq: 'daily',
        id: ['category', category, 'trending'],
        priority: '0.8'
    });
    sitemap.push({
        changefreq: 'weekly',
        id: ['category', category, 'popular'],
        rss: true,
        priority: '0.7'
    });
    sitemap.push({
        changefreq: 'always',
        id: ['category', category, 'latest'],
        rss: true,
        priority: '0.7'
    });
    sitemap.push({
        changefreq: 'daily',
        id: ['category', category, 'trending'],
        rss: true,
        priority: '0.7'
    });
}

export const MainSitemap = sitemap;
