const fs = require("fs");
const path = require("path");
const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    ButtonBuilder,
    StringSelectMenuBuilder,
    SeparatorSpacingSize,
    ButtonStyle,
    MessageFlags,
} = require("discord.js");

const ACCENT = 0x2B2D42;

const CATEGORY_META = {
    antinuke: { label: "Antinuke", blurb: "Server-nuke & unauthorized action protection" },
    automod: { label: "Automod", blurb: "Message filtering & strike escalation" },
    logging: { label: "Logging", blurb: "Event logs across your server" },
    info: { label: "Info", blurb: "Utility & bot information commands" },
    util: { label: "Utility", blurb: "General utility commands" },
};

const metaFor = (cat) => CATEGORY_META[cat.toLowerCase()] ?? { label: cat, blurb: "" };

module.exports = {
    name: "help",
    aliases: ["h", "commands", "cmds"],
    description: "View all available commands",
    category: "info",
    cooldown: 3,

    run: async (client, message) => {
        let prefix = client.config.prefix;
        const prefixData = await client.db.get(`prefix_${message.guild.id}`);
        if (prefixData) prefix = prefixData;

        const commandsPath = path.join(__dirname, "..");
        const categories = fs.readdirSync(commandsPath)
            .filter(d => fs.statSync(path.join(commandsPath, d)).isDirectory())
            .filter(c => !["owner", "subscription"].includes(c.toLowerCase()));

        const getCommands = (cat) => {
            const dir = path.join(commandsPath, cat);
            if (!fs.existsSync(dir)) return [];
            return fs.readdirSync(dir)
                .filter(f => f.endsWith(".js"))
                .map(f => require(path.join(dir, f)))
                .filter(c => c?.name);
        };

        const totalCommands = categories.reduce((sum, cat) => sum + getCommands(cat).length, 0);

        const sep  = () => new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small);
        const thin = () => new SeparatorBuilder().setDivider(false).setSpacing(SeparatorSpacingSize.Small);

        const makeDropdown = (selected = null) =>
            new StringSelectMenuBuilder()
                .setCustomId("help-category")
                .setPlaceholder(selected ? metaFor(selected).label : "Browse by category")
                .addOptions(
                    categories.map((cat) => {
                        const m = metaFor(cat);
                        return {
                            label: m.label,
                            description: m.blurb || undefined,
                            value: cat,
                            default: cat === selected,
                        };
                    })
                );

        const makeNavButtons = (homeDisabled) =>
            new ButtonBuilder()
                .setCustomId("home")
                .setLabel("Home")

                .setStyle(ButtonStyle.Secondary)
                .setDisabled(homeDisabled);

        const makeListButton = (listDisabled) =>
            new ButtonBuilder()
                .setCustomId("list")
                .setLabel("All Commands")
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(listDisabled);

        const makeLinkButtons = () => [
            new ButtonBuilder()
                .setLabel("Invite")

                .setStyle(ButtonStyle.Link)
                .setURL(client.config.inviteURL),
            new ButtonBuilder()
                .setLabel("Support Server")

                .setStyle(ButtonStyle.Link)
                .setURL(client.config.support_server_link),
        ];

        const buildHome = () =>
            new ContainerBuilder()
                .setAccentColor(ACCENT)
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(
                        `## ${client.user.username}\n` +
                        `-# \`${prefix}\` prefix  •  ${categories.length} categories  •  ${totalCommands} commands`
                    )
                )
                .addSeparatorComponents(sep())
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(
                        `Your all-in-one server protection suite — antinuke, automod and logging, all in one place.\n\n` +
                        `• Pick a category from the dropdown below\n` +
                        `• Or press **All Commands** for the full list`
                    )
                )
                .addSeparatorComponents(sep())
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(
                        categories.map((cat) => {
                            const m = metaFor(cat);
                            return `**${m.label}** — ${getCommands(cat).length} command(s)`;
                        }).join("\n")
                    )
                )
                .addSeparatorComponents(sep())
                .addActionRowComponents((row) =>
                    row.addComponents(makeNavButtons(true), makeListButton(false))
                )
                .addActionRowComponents((row) => row.addComponents(...makeLinkButtons()))
                .addActionRowComponents((row) => row.addComponents(makeDropdown()));

        const buildList = () => {
            const container = new ContainerBuilder()
                .setAccentColor(ACCENT)
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`## All Commands\n-# ${totalCommands} commands across ${categories.length} categories`)
                )
                .addSeparatorComponents(sep());

            categories.forEach((cat, index) => {
                const m = metaFor(cat);
                const cmds = getCommands(cat).map(c => `\`${c.name}\``).join("  ") || "—";
                container.addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(
                        `**${m.label}**\n${cmds}`
                    )
                );
                if (index < categories.length - 1) container.addSeparatorComponents(thin());
            });

            return container
                .addSeparatorComponents(sep())
                .addActionRowComponents((row) =>
                    row.addComponents(makeNavButtons(false), makeListButton(true))
                )
                .addActionRowComponents((row) => row.addComponents(makeDropdown()));
        };

        const addSection = (container, title, lines) => {
            container.addTextDisplayComponents(new TextDisplayBuilder().setContent(`**${title}**`));
            container.addSeparatorComponents(thin());
            container.addTextDisplayComponents(
                new TextDisplayBuilder().setContent(lines.map(l => `• \`${l}\``).join("\n"))
            );
        };

        const buildAntinukeCategory = () => {
            const m = metaFor("antinuke");
            const c = new ContainerBuilder().setAccentColor(ACCENT)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`## ${m.label}\n-# ${m.blurb}`))
                .addSeparatorComponents(sep());

            addSection(c, "Core", [
                `${prefix}antinuke`,
                `${prefix}antinuke enable`,
                `${prefix}antinuke disable`,
                `${prefix}antinuke status`,
            ]);
            c.addSeparatorComponents(sep());

            addSection(c, "Whitelist", [
                `${prefix}whitelist`,
                `${prefix}whitelist add <@user>`,
                `${prefix}whitelist remove <@user>`,
                `${prefix}whitelist show`,
                `${prefix}multiwhitelist add <@user1> <@user2> ...`,
                `${prefix}multiwhitelist remove <@user1> <@user2> ...`,
            ]);
            c.addSeparatorComponents(sep());

            addSection(c, "Extra Owner", [
                `${prefix}extraowner`,
                `${prefix}extraowner add`,
                `${prefix}extraowner remove`,
                `${prefix}extraowner show`,
            ]);

            return c
                .addSeparatorComponents(sep())
                .addActionRowComponents((row) => row.addComponents(makeNavButtons(false), makeListButton(false)))
                .addActionRowComponents((row) => row.addComponents(makeDropdown("antinuke")));
        };

        const buildAutomodCategory = () => {
            const m = metaFor("automod");
            const c = new ContainerBuilder().setAccentColor(ACCENT)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`## ${m.label}\n-# ${m.blurb}`))
                .addSeparatorComponents(sep());

            const blocks = [
                ["Core", [
                    `${prefix}automod`,
                    `${prefix}automod enable`,
                    `${prefix}automod disable`,
                    `${prefix}automod status`,
                    `${prefix}amsetup — Full setup`,
                ]],
                ["User Whitelist", [
                    `${prefix}amwhitelist add <@user>`,
                    `${prefix}amwhitelist remove <@user>`,
                    `${prefix}amwhitelist show`,
                    `${prefix}amwhitelist reset`,
                    `${prefix}ammultiwhitelist add <@user1> <@user2> ...`,
                    `${prefix}ammultiwhitelist remove <@user1> <@user2> ...`,
                ]],
                ["Channel & Role Whitelist", [
                    `${prefix}amchannelwl add #channel`,
                    `${prefix}amchannelwl remove #channel`,
                    `${prefix}amchannelwl show`,
                    `${prefix}amrolewl add @role`,
                    `${prefix}amrolewl remove @role`,
                    `${prefix}amrolewl show`,
                ]],
                ["Custom Filter & History", [
                    `${prefix}amfilter add <word>`,
                    `${prefix}amfilter remove <word>`,
                    `${prefix}amfilter show`,
                    `${prefix}amfilter reset`,
                    `${prefix}amhistory <@user> — View strikes & violations`,
                ]],
            ];

            blocks.forEach(([title, lines]) => {
                addSection(c, title, lines);
                c.addSeparatorComponents(sep());
            });

            return c
                .addActionRowComponents((row) => row.addComponents(makeNavButtons(false), makeListButton(false)))
                .addActionRowComponents((row) => row.addComponents(makeDropdown("automod")));
        };

        const buildLoggingCategory = () => {
            const m = metaFor("logging");
            const c = new ContainerBuilder().setAccentColor(ACCENT)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`## ${m.label}\n-# ${m.blurb}`))
                .addSeparatorComponents(sep());

            addSection(c, "Commands", [
                `${prefix}logging`,
                `${prefix}logging enable`,
                `${prefix}logging disable`,
                `${prefix}logging status`,
                `${prefix}logging setup — Configure channels per event group`,
            ]);

            return c
                .addSeparatorComponents(sep())
                .addActionRowComponents((row) => row.addComponents(makeNavButtons(false), makeListButton(false)))
                .addActionRowComponents((row) => row.addComponents(makeDropdown("logging")));
        };

        const buildCategory = (cat) => {
            if (cat.toLowerCase() === "antinuke")     return buildAntinukeCategory();
            if (cat.toLowerCase() === "automod")      return buildAutomodCategory();
            if (cat.toLowerCase() === "logging")      return buildLoggingCategory();

            const m = metaFor(cat);
            const cmds = getCommands(cat).map(c => `\`${c.name}\` — ${c.description ?? "No description"}`).join("\n") || "None";
            return new ContainerBuilder()
                .setAccentColor(ACCENT)
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`## ${m.label}`)
                )
                .addSeparatorComponents(sep())
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(cmds)
                )
                .addSeparatorComponents(sep())
                .addActionRowComponents((row) =>
                    row.addComponents(makeNavButtons(false), makeListButton(false))
                )
                .addActionRowComponents((row) => row.addComponents(makeDropdown(cat)));
        };

        const msg = await message.reply({
            components: [buildHome()],
            flags: MessageFlags.IsComponentsV2,
        });

        const collector = msg.createMessageComponentCollector({
            filter: (i) => {
                if (i.user.id !== message.author.id) {
                    i.reply({ content: `${client.emoji.cross} Only the command author can use this menu.`, ephemeral: true });
                    return false;
                }
                return true;
            },
            time: 0,
        });

        collector.on("collect", async (i) => {
            if (i.customId === "home") {
                return i.update({ components: [buildHome()], flags: MessageFlags.IsComponentsV2 });
            }

            if (i.customId === "list") {
                return i.update({ components: [buildList()], flags: MessageFlags.IsComponentsV2 });
            }

            if (i.values?.[0]) {
                return i.update({ components: [buildCategory(i.values[0])], flags: MessageFlags.IsComponentsV2 });
            }
        });
    },
};
