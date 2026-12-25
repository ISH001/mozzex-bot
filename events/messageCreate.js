const { Events, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

const SERVICES_GUILD_ID = '1580523400374255616';
const OWNER_ID = '1562493701014552577';
const MOD_LOGS_ID = '1580574696636682280';

const URL_REGEX = /(https?:\/\/[^\s]+|www\.[^\s]+|discord\.gg\/[^\s]+|discord\.com\/invite\/[^\s]+|discordapp\.com\/invite\/[^\s]+|t\.me\/[^\s]+)/i;
const ALLOWED_DOMAINS = ['mozzex.zylgmart.com', 'mozzex-capital.pages.dev'];

function isStaffOrOwner(member, userId) {
  if (userId === OWNER_ID) return true;
  if (!member) return false;
  if (member.permissions.has(PermissionFlagsBits.Administrator) || member.permissions.has(PermissionFlagsBits.ManageMessages)) {
    return true;
  }
  return member.roles.cache.some(r => /staff|admin|founder|owner|mod/i.test(r.name));
}

async function logToModLogs(guild, embed) {
  try {
    const modLogs = guild.channels.cache.get(MOD_LOGS_ID) || guild.channels.cache.find(c => c.name.includes('mod-logs'));
    if (modLogs) await modLogs.send({ embeds: [embed] });
  } catch (err) {
    console.error('[AntiScam] Failed to log to mod-logs:', err.message);
  }
}

module.exports = {
  name: Events.MessageCreate,
  async execute(message) {
    if (!message.guild || message.author.bot) return;
    if (message.guild.id !== SERVICES_GUILD_ID) return;

    const member = message.member || await message.guild.members.fetch(message.author.id).catch(() => null);
    if (isStaffOrOwner(member, message.author.id)) return;

    const chName = message.channel.name || '';

    // 1. Honeypot Channel Trap (#🚫・do-not-type)
    if (chName.includes('do-not-type') || chName.includes('honeypot')) {
      const contentPreview = (message.content || '[Attachment/Embed]').slice(0, 500);
      await message.delete().catch(() => {});

      let actionTaken = 'Message deleted';
      if (member && member.bannable) {
        await member.ban({
          deleteMessageSeconds: 604800,
          reason: 'Triggered automated anti-scam honeypot (#do-not-type)'
        }).catch(() => {});
        actionTaken = 'Banned + 7d messages purged';
      }

      const logEmbed = new EmbedBuilder()
        .setColor(0x09090b)
        .setTitle('🍯 HONEYPOT TRIGGERED')
        .addFields(
          { name: 'User', value: `${message.author.tag} (<@${message.author.id}>)`, inline: true },
          { name: 'Action', value: actionTaken, inline: true },
          { name: 'Channel', value: `<#${message.channel.id}>`, inline: true },
          { name: 'Content', value: `\`\`\`${contentPreview}\`\`\`` }
        )
        .setTimestamp();

      await logToModLogs(message.guild, logEmbed);
      return;
    }

    // 2. Public Channel Anti-Scam Link Filter (skip private ticket-* channels so customers can send order URLs)
    if (chName.startsWith('ticket-')) return;

    const raw = message.content || '';
    const match = raw.match(URL_REGEX);
    if (match) {
      const lower = raw.toLowerCase();
      const isWhitelisted = ALLOWED_DOMAINS.some(d => lower.includes(d));
      if (!isWhitelisted) {
        await message.delete().catch(() => {});

        const warnMsg = await message.channel.send({
          content: `⚠️ <@${message.author.id}> External links & invites are blocked in public channels. Please share order links only inside a private ticket.`
        }).catch(() => null);
        if (warnMsg) {
          setTimeout(() => warnMsg.delete().catch(() => {}), 5000);
        }

        const logEmbed = new EmbedBuilder()
          .setColor(0x09090b)
          .setTitle('🛡️ SCAM / EXTERNAL LINK BLOCKED')
          .addFields(
            { name: 'User', value: `${message.author.tag} (<@${message.author.id}>)`, inline: true },
            { name: 'Channel', value: `<#${message.channel.id}>`, inline: true },
            { name: 'Blocked Content', value: `\`\`\`${raw.slice(0, 500)}\`\`\`` }
          )
          .setTimestamp();

        await logToModLogs(message.guild, logEmbed);
      }
    }
  }
};
