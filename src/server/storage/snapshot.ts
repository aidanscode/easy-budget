type Row = Record<string, SqlStorageValue>;

export type Snapshot = Array<{ table: string; rows: Array<Row> }>;

// Parents come before the tables that reference them.
const TABLES = ["income", "categories", "line_items", "transactions"];

export function takeSnapshot(sql: SqlStorage): Snapshot {
	return TABLES.map((table) => ({
		table,
		rows: sql.exec<Row>(`SELECT * FROM ${table}`).toArray(),
	}));
}

export function restoreSnapshot(sql: SqlStorage, snapshot: Snapshot): void {
	for (const table of TABLES.toReversed()) {
		sql.exec(`DELETE FROM ${table}`);
	}
	for (const { table, rows } of snapshot) {
		for (const row of rows) {
			insertRow(sql, table, row);
		}
	}
}

function insertRow(sql: SqlStorage, table: string, row: Row): void {
	const columns = Object.keys(row);
	const placeholders = columns.map(() => "?");
	sql.exec(
		`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders.join(", ")})`,
		...Object.values(row),
	);
}
