const DiscordSmith = require('discord.js');
const smithmta = require('gamedig');
const smithconfig = require('./config.json');

const smithbot = new DiscordSmith.Client({ intents: [DiscordSmith.Intents.FLAGS.GUILDS] });
const { SlashCommandBuilder } = require('@discordjs/builders');
const { REST } = require('@discordjs/rest');
const { Routes } = require('discord-api-types/v9');
const { config } = require('process');

const commands = [

]
    .map(command => command.toJSON());

const rest = new REST({ version: '9' }).setToken(smithconfig.token);

smithbot.once('ready', () => {
    console.log(`Logged in as: ${smithbot.user.tag}`);

    const channelId = smithconfig.channelId;
    const channel = smithbot.channels.cache.get(channelId);

    if (!channel) {
        console.log("القناة غير موجودة");
        return;
    }

    setInterval(() => {
        smithmta.query({
            type: 'mtasa',
            host: `${smithconfig.server_ip}`,
            port: `${smithconfig.server_port}`
        }).then(async (state) => {
            const smithembed = new DiscordSmith.MessageEmbed()
                .setTitle(`${state.name}`)
                .setColor(`#ff00fa`)
                .addField(`> <:logo:1368667264815071405> Map :`, ` - ${state.map}`, true)
                .addField(`> <:game:1368666709325516870> Gametype :`, ` - ${state.raw.gametype}`, true)
                .addField(`> <:dev:1368666660160147556> Developer :`, ` - ${state.raw.Developer}`, true)
                .addField(`> <:membro:1368666598545817670> Player :`, ` - ${state.raw.numplayers}/${state.maxplayers}`, true)
                .addField(`> <:ip:1368666553318637699>  Ping:`, ` - ${state.ping}ms`, true)
                .addField(`> <:ping:1368672941931364402> IP:`, ` - ${state.connect}`, true)
                .setTimestamp()
                .setFooter(`DEVLOPED BY YOUSSEF`)
                .setImage(smithconfig.imageUrl);

            const messages = await channel.messages.fetch({ limit: 1 });
            const lastMessage = messages.first();

            if (lastMessage) {
                lastMessage.edit({ embeds: [smithembed] });
            } else {
                channel.send({ embeds: [smithembed] });
            }
        }).catch(err => {
            console.log(err);
        });
    }, 3000);

    (async () => {
        try {
            await rest.put(
                Routes.applicationGuildCommands(smithbot.user.id, `${smithconfig.guildId}`),
                { body: commands },
            );

            console.log('Successfully registered application commands.');
        } catch (error) {
            console.error(error);
        }
    })();
});

smithbot.login(smithconfig.token);
