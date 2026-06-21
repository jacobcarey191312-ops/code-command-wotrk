const { Client, Collection, GatewayIntentBits } = require("discord.js");
const fs = require("fs");
require("dotenv").config();

const client = new Client({
    intents: [GatewayIntentBits.Guilds]
});

client.commands = new Collection();

// 🔥 LOAD ALL COMMANDS (including subfolders)
function loadCommands(dir) {
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const path = `${dir}/${file}`;

        if (fs.lstatSync(path).isDirectory()) {
            loadCommands(path);
        } else if (file.endsWith(".js")) {
            const command = require(`./${path}`);

            if (!command.data || !command.data.name) {
                console.log(`❌ Skipped invalid command: ${file}`);
                continue;
            }

            client.commands.set(command.data.name, command);
            console.log(`✅ Loaded command: ${command.data.name}`);
        }
    }
}

loadCommands("./commands");

client.on("interactionCreate", async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);

    if (!command) {
        console.log("❌ Command not found:", interaction.commandName);
        return;
    }

    try {
        await command.execute(interaction);
    } catch (err) {
        console.error("❌ Command error:", err);

        if (!interaction.replied) {
            await interaction.reply({
                content: "❌ Command crashed",
                ephemeral: true
            });
        }
    }
});

client.once("ready", () => {
    console.log(`✅ Logged in as ${client.user.tag}`);
    console.log(`📦 Loaded ${client.commands.size} commands`);
});

client.login(process.env.TOKEN);