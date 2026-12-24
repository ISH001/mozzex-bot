const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const config = require('../config');

const GUILD_ID = '1580523400374255616';
const ICONS_DIR = path.join(__dirname, '..', 'assets', 'brand-icons');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent]
});

client.once('ready', async () => {
  console.log(`[Upload Logos] Logged in as ${client.user.tag}`);
  const guild = client.guilds.cache.get(GUILD_ID);
  if (!guild) {
    console.error('Guild not found');
    process.exit(1);
  }

  const brandNames = [
    'TikTok', 'Instagram', 'TwitterX', 'YouTube', 'Telegram',
    'Twitch', 'Facebook', 'Threads', 'Snapchat', 'Reddit',
    'LinkedIn', 'Spotify', 'Discord'
  ];

  // 1. Upload Custom Emojis (or reuse existing)
  const emojiMap = {};
  await guild.emojis.fetch();
  for (const name of brandNames) {
    const filePath = path.join(ICONS_DIR, `${name}.png`);
    if (!fs.existsSync(filePath)) continue;
    let emoji = guild.emojis.cache.find(e => e.name === name);
    if (!emoji) {
      try {
        emoji = await guild.emojis.create({ attachment: filePath, name });
        console.log(`✅ Created emoji :${name}: -> <:${emoji.name}:${emoji.id}>`);
      } catch (e) {
        console.warn(`⚠️ Emoji ${name} failed:`, e.message);
      }
    } else {
      console.log(`ℹ️ Reusing emoji :${name}: -> <:${emoji.name}:${emoji.id}>`);
    }
    if (emoji) emojiMap[name] = `<:${emoji.name}:${emoji.id}>`;
  }

  // 2. Upload Top 5 Stickers (server limit = 5 for non-boosted)
  const stickerTargets = [
    { name: 'TikTok', tags: 'tiktok' },
    { name: 'Instagram', tags: 'instagram' },
    { name: 'TwitterX', tags: 'twitter' },
    { name: 'YouTube', tags: 'youtube' },
    { name: 'Discord', tags: 'discord' }
  ];
  await guild.stickers.fetch();
  for (const st of stickerTargets) {
    const existing = guild.stickers.cache.find(s => s.name === st.name);
    if (!existing) {
      try {
        const created = await guild.stickers.create({
          file: path.join(ICONS_DIR, `${st.name}.png`),
          name: st.name,
          tags: st.tags,
          description: `Official ${st.name} Logo`
        });
        console.log(`✅ Created sticker ${created.name} (${created.id})`);
      } catch (e) {
        console.warn(`⚠️ Sticker ${st.name} failed (limit reached?):`, e.message);
      }
    }
  }

  // 3. Edit Bot Embeds In-Place (TikTok, Instagram, TwitterX)
  const embedChannels = [
    { match: 'tiktok-boosts', key: 'TikTok', oldTitlePrefix: '📱 TIKTOK BOOSTS' },
    { match: 'instagram-boosts', key: 'Instagram', oldTitlePrefix: '📸 INSTAGRAM BOOSTS' },
    { match: 'twitter-boosts', key: 'TwitterX', oldTitlePrefix: '𝕏 TWITTER (X) BOOSTS' }
  ];
  for (const item of embedChannels) {
    const ch = guild.channels.cache.find(c => c.name.includes(item.match));
    if (!ch || !emojiMap[item.key]) continue;
    const msgs = await ch.messages.fetch({ limit: 5 });
    const botMsg = msgs.find(m => m.author.id === client.user.id && m.embeds.length > 0);
    if (botMsg) {
      const oldEmbed = botMsg.embeds[0];
      const newEmbed = EmbedBuilder.from(oldEmbed)
        .setTitle(`${emojiMap[item.key]}  ${oldEmbed.title.replace(/^[^\w]+/, '')}`);
      await botMsg.edit({ embeds: [newEmbed] });
      console.log(`✅ Updated embed in #${ch.name} with ${emojiMap[item.key]}`);
    }
  }

  // 4. Update the 10 Markdown Channels (preserving 100% exact prices & wording)
  const mdChannels = [
    { match: 'youtube-boosts', key: 'YouTube', oldChar: '▶️' },
    { match: 'telegram-boosts', key: 'Telegram', oldChar: '✈️' },
    { match: 'twitch-boosts', key: 'Twitch', oldChar: '🎮' },
    { match: 'facebook-boosts', key: 'Facebook', oldChar: '📘' },
    { match: 'threads-boosts', key: 'Threads', oldChar: '🧵' },
    { match: 'snapchat-boosts', key: 'Snapchat', oldChar: '👻' },
    { match: 'reddit-boosts', key: 'Reddit', oldChar: '👽' },
    { match: 'linkedin-boosts', key: 'LinkedIn', oldChar: '💼' },
    { match: 'spotify-boosts', key: 'Spotify', oldChar: '🎧' },
    { match: 'discord-accounts', key: 'Discord', oldChar: '🛡️' }
  ];

  for (const item of mdChannels) {
    const ch = guild.channels.cache.find(c => c.name.includes(item.match));
    if (!ch || !emojiMap[item.key]) continue;
    const msgs = await ch.messages.fetch({ limit: 5 });
    const targetMsg = msgs.find(m => m.content && m.content.includes('##'));
    if (!targetMsg) continue;
    if (targetMsg.content.includes(emojiMap[item.key])) {
      console.log(`ℹ️ #${ch.name} already has ${emojiMap[item.key]}`);
      continue;
    }
    const updatedContent = targetMsg.content.replace(item.oldChar, emojiMap[item.key]);
    if (targetMsg.author.id === client.user.id) {
      await targetMsg.edit({ content: updatedContent });
    } else {
      await ch.send({ content: updatedContent });
      await targetMsg.delete().catch(() => {});
    }
    console.log(`✅ Updated #${ch.name} with ${emojiMap[item.key]}`);
  }

  console.log('\n🎉 ALL OFFICIAL LOGOS & STICKERS APPLIED!');
  process.exit(0);
});

client.login(config.token);
