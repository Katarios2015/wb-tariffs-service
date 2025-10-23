// knexfile.cjs
module.exports = {
    client: "pg",
    connection: {
        host: process.env.POSTGRES_HOST || "postgres",
        port: parseInt(process.env.POSTGRES_PORT || "5432"),
        database: process.env.POSTGRES_DB || "postgres",
        user: process.env.POSTGRES_USER || "postgres",
        password: process.env.POSTGRES_PASSWORD || "postgres",
    },
    migrations: {
        directory: "./dist/postgres/migrations",
        tableName: "migrations",
    },
};
