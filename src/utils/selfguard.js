'use strict';

const { PermissionFlagsBits, ChannelType } = require('discord.js');

const PROTECTION_ROLES = [
  { key: 'elite', name: 'Infernum Elite Security', color: 0xE63946 },
  { key: 'prime', name: 'Infernum Prime Security', color: 0x8B0000 },
];
const LOG_CHANNEL_NAME = 'infernum-logs';

const rolesKey = (gid) => `antinuke_roles_${gid}`;
const logKey   = (gid) => `antinuke_logchannel_${gid}`;

async function ensureProtectionRoles(client, guild) {
  const me = guild.members.me;
  if (!me?.permissions.has(PermissionFlagsBits.ManageRoles)) return false;
  const saved = client.lmdbGet(rolesKey(guild.id)) || {};
  const botTop = me.roles.highest.position;
  for (const def of PROTECTION_ROLES) {
    try {
      let role = guild.roles.cache.get(saved[def.key]) ||
                 guild.roles.cache.find(r => r.name === def.name);
      if (!role) {
        role = await guild.roles.create({
          name: def.name, color: def.color, permissions: [], hoist: false, mentionable: false,
          reason: 'INFERNUM Security: protection role',
        });
      } else if (role.name !== def.name || role.color !== def.color) {
        await role.edit({ name: def.name, color: def.color, reason: 'INFERNUM Security: self-protect' }).catch(() => {});
      }
      saved[def.key] = role.id;
      if (role.position < botTop - 1) await role.setPosition(Math.max(botTop - 1, 1)).catch(() => {});
      if (!me.roles.cache.has(role.id)) await me.roles.add(role).catch(() => {});
    } catch (_) {}
  }
  client.lmdbSet(rolesKey(guild.id), saved);
  return true;
}

async function ensureLogChannel(client, guild) {
  try {
    const me = guild.members.me;
    if (!me?.permissions.has(PermissionFlagsBits.ManageChannels)) return null;
    let ch = guild.channels.cache.get(client.lmdbGet(logKey(guild.id))) ||
             guild.channels.cache.find(c => c.type === ChannelType.GuildText && c.name === LOG_CHANNEL_NAME);
    if (!ch) {
      ch = await guild.channels.create({
        name: LOG_CHANNEL_NAME,
        type: ChannelType.GuildText,
        topic: 'INFERNUM Security — antinuke action logs',
        permissionOverwrites: [
          { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
          { id: me.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks] },
          ...(guild.ownerId ? [{ id: guild.ownerId, allow: [PermissionFlagsBits.ViewChannel] }] : []),
        ],
        reason: 'INFERNUM Security: logs channel',
      });
    }
    client.lmdbSet(logKey(guild.id), ch.id);
    return ch;
  } catch (_) { return null; }
}

async function ensureAll(client, guild) {
  await ensureProtectionRoles(client, guild);
  return ensureLogChannel(client, guild);
}

// Is this audit-log entry tampering with the antinuke's own assets?
function isTamper(client, gid, botId, data) {
  const t = data.target_id;
  const saved = client.lmdbGet(rolesKey(gid)) || {};
  const roleIds = Object.values(saved);
  const logId = client.lmdbGet(logKey(gid));
  switch (data.action_type) {
    case 31: case 32: return roleIds.includes(t);                    // protection role edited/deleted
    case 11: case 12: return !!logId && t === logId;                 // logs channel edited/deleted
    case 14: case 15: return !!logId && t === logId;                 // logs channel perms changed
    case 25:                                                         // bot's roles changed
      if (t !== botId) return false;
      return (data.changes || []).some(c =>
        c.key === '$remove' && (c.new_value || []).some(r => roleIds.includes(r.id)));
    default: return false;
  }
}

// Watchdog: periodically make sure everything still exists for guilds with antinuke on.
function startWatchdog(client, intervalMs = 60_000) {
  return setInterval(() => {
    for (const g of client.guilds.cache.values()) {
      if (client.lmdbGet(`antinuke_${g.id}`) !== 'enabled') continue;
      const saved = client.lmdbGet(rolesKey(g.id)) || {};
      const me = g.members.me;
      const rolesOk = PROTECTION_ROLES.every(d => saved[d.key] && g.roles.cache.has(saved[d.key]) && me?.roles.cache.has(saved[d.key]));
      const logOk = g.channels.cache.has(client.lmdbGet(logKey(g.id)));
      if (!rolesOk || !logOk) ensureAll(client, g).catch(() => {});
    }
  }, intervalMs);
}

module.exports = { PROTECTION_ROLES, ensureProtectionRoles, ensureLogChannel, ensureAll, isTamper, startWatchdog };
