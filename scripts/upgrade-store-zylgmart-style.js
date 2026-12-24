const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, EmbedBuilder, AttachmentBuilder } = require('discord.js');
const config = require('../config');

const GUILD_ID = '1580523400374255616';
const TICKET_CHANNEL_ID = '1580574682044960879';
const ICONS_DIR = path.join(__dirname, '..', 'assets', 'brand-icons');
const MOZZEX_LOGO = path.join(__dirname, '..', 'assets', 'server-logo.png');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

const storeChannels = [
  {
    match: 'tiktok-boosts',
    webhookName: 'MZ | TIKTOK',
    emojiKey: 'TikTok',
    color: 0xFE2C55,
    title: 'TIKTOK GROWTH BOOSTS',
    bullets: [
      'High-Retention & FYP Ready ✅',
      '30-Day Refill Protection ✅',
      'Zero Password Required ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Followers:** `€4.99` *(Per 1K)*',
      '**1K Likes:** `€2.49` *(Per 1K)*',
      '**10K Views:** `€1.99` *(Per 10K)*'
    ]
  },
  {
    match: 'instagram-boosts',
    webhookName: 'MZ | INSTAGRAM',
    emojiKey: 'Instagram',
    color: 0xE1306C,
    title: 'INSTAGRAM GROWTH BOOSTS',
    bullets: [
      'Clean Social Proof & Fast Start ✅',
      '30-Day Refill Protection ✅',
      'Zero Password Required ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Followers:** `€3.99` *(Per 1K)*',
      '**1K Likes:** `€1.99` *(Per 1K)*',
      '**10K Reels / Views:** `€2.49` *(Per 10K)*'
    ]
  },
  {
    match: 'twitter-boosts',
    webhookName: 'MZ | TWITTER (X)',
    emojiKey: 'TwitterX',
    color: 0xE4E4E7,
    title: 'TWITTER (X) GROWTH BOOSTS',
    bullets: [
      'Web3, Brand & Creator Ready ✅',
      'High-Retention Delivery ✅',
      'Zero Password Required ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Followers:** `€6.99` *(Per 1K)*',
      '**1K Post Likes:** `€3.49` *(Per 1K)*',
      '**10K Views:** `€2.49` *(Per 10K)*'
    ]
  },
  {
    match: 'youtube-boosts',
    webhookName: 'MZ | YOUTUBE',
    emojiKey: 'YouTube',
    color: 0xFF0000,
    title: 'YOUTUBE GROWTH SERVICES',
    bullets: [
      'Algorithm & Shorts Friendly ✅',
      'UHQ Retention Guaranteed ✅',
      'Zero Password Required ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Subscribers (UHQ):** `€11.99`',
      '**1K Video Views:** `€6.99`',
      '**1K Shorts Views:** `€6.99`',
      '**1K Likes:** `€6.99`'
    ]
  },
  {
    match: 'telegram-boosts',
    webhookName: 'MZ | TELEGRAM',
    emojiKey: 'Telegram',
    color: 0x26A5E4,
    title: 'TELEGRAM GROWTH SERVICES',
    bullets: [
      'Channels & Groups Supported ✅',
      'Instant / Fast Delivery ✅',
      'Zero Admin Access Required ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Channel / Group Members:** `€7.99`',
      '**1K Post Views:** `€5.99`',
      '**1K Reactions (Mixed / Positive):** `€5.99`'
    ]
  },
  {
    match: 'twitch-boosts',
    webhookName: 'MZ | TWITCH',
    emojiKey: 'Twitch',
    color: 0x9146FF,
    title: 'TWITCH GROWTH SERVICES',
    bullets: [
      'Affiliate & Partner Goal Ready ✅',
      'Stable Stream Presence ✅',
      'Zero Password Required ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Followers:** `€4.99`',
      '**Live Viewers (100 viewers / 1 hr):** `€4.99`'
    ]
  },
  {
    match: 'facebook-boosts',
    webhookName: 'MZ | FACEBOOK',
    emojiKey: 'Facebook',
    color: 0x1877F2,
    title: 'FACEBOOK GROWTH SERVICES',
    bullets: [
      'Pages, Profiles & Reels ✅',
      'High-Retention Delivery ✅',
      'Zero Password Required ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Profile Followers:** `€7.99`',
      '**1K Post / Photo Likes:** `€3.99`',
      '**1K Video / Reel Views:** `€3.99`',
      '**1K Group Members:** `€9.99`'
    ]
  },
  {
    match: 'threads-boosts',
    webhookName: 'MZ | THREADS',
    emojiKey: 'Threads',
    color: 0xFFFFFF,
    title: 'THREADS GROWTH SERVICES',
    bullets: [
      'Early Traction & Reach ✅',
      'High-Retention Accounts ✅',
      'Zero Password Required ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Followers:** `€11.99`',
      '**1K Likes:** `€5.99`',
      '**1K Reposts / Reshares:** `€6.99`'
    ]
  },
  {
    match: 'snapchat-boosts',
    webhookName: 'MZ | SNAPCHAT',
    emojiKey: 'Snapchat',
    color: 0xFFFC00,
    title: 'SNAPCHAT GROWTH SERVICES',
    bullets: [
      'Public Profile & Spotlight ✅',
      'Fast Delivery Guaranteed ✅',
      'Zero Password Required ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Followers / Subscribers:** `€12.99`',
      '**1K Story / Spotlight Views:** `€3.99`',
      '**1K Spotlight Likes:** `€3.99`'
    ]
  },
  {
    match: 'reddit-boosts',
    webhookName: 'MZ | REDDIT',
    emojiKey: 'Reddit',
    color: 0xFF4500,
    title: 'REDDIT GROWTH SERVICES',
    bullets: [
      'Anti-Bot Filter Safe ✅',
      'High-Retention Upvotes & Members ✅',
      'Zero Password Required ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Subreddit Members:** `€19.99`',
      '**1K Profile Followers:** `€19.99`',
      '**100 Post / Comment Upvotes:** `€7.99`'
    ]
  },
  {
    match: 'linkedin-boosts',
    webhookName: 'MZ | LINKEDIN',
    emojiKey: 'LinkedIn',
    color: 0x0A66C2,
    title: 'LINKEDIN B2B GROWTH',
    bullets: [
      'Company & Personal Authority ✅',
      'High-Retention Profiles ✅',
      'Zero Password Required ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Company Page Followers:** `€27.99`',
      '**1K Profile Followers:** `€27.99`',
      '**1K Post Likes / Reactions:** `€17.99`',
      '**1K Post Shares / Reposts:** `€17.99`'
    ]
  },
  {
    match: 'website-traffic',
    webhookName: 'MZ | WEB TRAFFIC',
    emojiKey: null,
    emojiFallback: '🌐',
    color: 0xE4E4E7,
    title: 'WEBSITE TRAFFIC SERVICES',
    bullets: [
      'Stores, Blogs & Landing Pages ✅',
      'Worldwide & Geo-Targeted ✅',
      'Analytics Trackable ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Worldwide Traffic (Standard):** `€6.99`',
      '**1K Geo-Targeted Traffic (US / UK / EU):** `€8.99`',
      '**1K Search Engine Traffic (SEO Keyword):** `€11.99`'
    ]
  },
  {
    match: 'spotify-boosts',
    webhookName: 'MZ | SPOTIFY',
    emojiKey: 'Spotify',
    color: 0x1DB954,
    title: 'SPOTIFY GROWTH SERVICES',
    bullets: [
      'Tracks, Albums & Artist Profiles ✅',
      'Safe Organic Pacing ✅',
      'Zero Password Required ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**1K Track / Album Plays (Worldwide):** `€8.99`',
      '**1K Artist Followers:** `€9.99`',
      '**1K Playlist Followers:** `€8.99`',
      '**1K Track Saves:** `€8.99`',
      '**1K Monthly Listeners:** `€12.99`'
    ]
  },
  {
    match: 'discord-accounts',
    webhookName: 'MZ | DISCORD ACCOUNTS',
    emojiKey: 'Discord',
    color: 0x5865F2,
    title: 'DISCORD AGED ACCOUNTS',
    bullets: [
      'Full Access (Email:Pass:Token) ✅',
      'Instant Delivery Inside Ticket ✅',
      'Bulk Orders (10+) Get 15% OFF ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**2024–2025 Aged Account:** `€3.99`',
      '**2022–2023 Aged Account:** `€5.99`',
      '**2020–2021 Aged Account:** `€9.99`',
      '**2018–2019 Aged Account:** `€14.99`',
      '**2017 Aged Account:** `€22.99`',
      '**2016 Aged Account:** `€34.99`'
    ]
  },
  {
    match: 'bundles-and-deals',
    webhookName: 'MZ | BUNDLES',
    emojiKey: null,
    emojiFallback: '📦',
    color: 0xE4E4E7,
    title: 'CREATOR & VIRAL BUNDLES',
    bullets: [
      'Save Up To 30% vs Individual ✅',
      'Mix Across TikTok, IG & X ✅',
      'Priority Delivery Included ✅',
      'Accepting Crypto (0% Fee), PayPal & Card'
    ],
    prices: [
      '**Viral Kickstart:** `€9.99` *(1K Followers + 1K Likes + 10K Views)*',
      '**Creator Growth:** `€24.99` *(5K Followers + 5K Likes + 50K Views)*',
      '**Agency Authority:** `€49.99` *(10K Followers + 10K Likes + 150K Views)*'
    ]
  }
];

client.once('ready', async () => {
  console.log(`[Zylgmart Style] Logged in as ${client.user.tag}`);
  const guild = client.guilds.cache.get(GUILD_ID);
  if (!guild) process.exit(1);

  await guild.emojis.fetch();
  // Refresh all 13 emojis with borderless transparent PNGs
  const brandKeys = ['TikTok','Instagram','TwitterX','YouTube','Telegram','Twitch','Facebook','Threads','Snapchat','Reddit','LinkedIn','Spotify','Discord'];
  for (const key of brandKeys) {
    const oldEmoji = guild.emojis.cache.find(e => e.name === key);
    if (oldEmoji) await oldEmoji.delete('Refresh transparent icon').catch(() => {});
    const filePath = path.join(ICONS_DIR, `${key}.png`);
    if (fs.existsSync(filePath)) {
      await guild.emojis.create({ attachment: filePath, name: key }).catch(() => {});
    }
  }
  await guild.emojis.fetch();

  // Refresh top 5 stickers with borderless transparent PNGs
  await guild.stickers.fetch();
  const stickerTargets = [
    { name: 'TikTok', tags: 'tiktok' },
    { name: 'Instagram', tags: 'instagram' },
    { name: 'TwitterX', tags: 'twitter' },
    { name: 'YouTube', tags: 'youtube' },
    { name: 'Discord', tags: 'discord' }
  ];
  for (const st of stickerTargets) {
    const oldSt = guild.stickers.cache.find(s => s.name === st.name);
    if (oldSt) await oldSt.delete('Refresh transparent sticker').catch(() => {});
    await guild.stickers.create({
      file: path.join(ICONS_DIR, `${st.name}.png`),
      name: st.name,
      tags: st.tags,
      description: `Official ${st.name} Logo`
    }).catch(() => {});
  }

  for (const item of storeChannels) {
    const ch = guild.channels.cache.find(c => c.name.includes(item.match));
    if (!ch) continue;

    // Wipe existing messages in store channel
    const oldMsgs = await ch.messages.fetch({ limit: 15 });
    for (const [, m] of oldMsgs) await m.delete().catch(() => {});

    const emojiObj = item.emojiKey ? guild.emojis.cache.find(e => e.name === item.emojiKey) : null;
    const iconStr = emojiObj ? `<:${emojiObj.name}:${emojiObj.id}>` : (item.emojiFallback || '💎');
    const thumbFile = item.emojiKey && fs.existsSync(path.join(ICONS_DIR, `${item.emojiKey}.png`))
      ? path.join(ICONS_DIR, `${item.emojiKey}.png`)
      : MOZZEX_LOGO;
    const thumbName = item.emojiKey ? `${item.emojiKey}.png` : 'mozzex-logo.png';

    const desc =
      `## ${iconStr}  **${item.title}**  ${iconStr}\n` +
      item.bullets.map(b => `> - ${b}`).join('\n') +
      `\n\n### 💲 **PRICING**\n` +
      item.prices.map(p => `> ${p}`).join('\n') +
      `\n> *Need custom amounts or bulk? Open a ticket!*` +
      `\n\n**To Buy:** <#${TICKET_CHANNEL_ID}>`;

    const embed = new EmbedBuilder()
      .setColor(item.color)
      .setDescription(desc)
      .setThumbnail(`attachment://${thumbName}`)
      .setFooter({ text: '©Mozzex Services. All Rights Reserved.\nT&C Apply*' });

    // Use Webhook like Zylgmart ("ZM | NETFLIX" -> "MZ | TIKTOK")
    try {
      const hooks = await ch.fetchWebhooks();
      let hook = hooks.find(h => h.name === item.webhookName);
      if (!hook) {
        hook = await ch.createWebhook({
          name: item.webhookName,
          avatar: MOZZEX_LOGO
        });
      }
      await hook.send({
        username: item.webhookName,
        embeds: [embed],
        files: [new AttachmentBuilder(thumbFile, { name: thumbName })]
      });
      console.log(`✅ Posted Zylgmart-style webhook embed in #${ch.name}`);
    } catch (err) {
      // Fallback to bot send if webhook limit hit
      await ch.send({
        embeds: [embed],
        files: [new AttachmentBuilder(thumbFile, { name: thumbName })]
      });
      console.log(`✅ Posted Zylgmart-style bot embed in #${ch.name}`);
    }
  }

  console.log('\n🎉 ALL 15 STORE CHANNELS UPGRADED TO ZYLGMART STYLE!');
  process.exit(0);
});

client.login(config.token);
