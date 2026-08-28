import * as SQLite from 'expo-sqlite';

let db = null;

export async function getDB() {
  try {
    if (!db) {
      db = await SQLite.openDatabaseAsync('habitos.db');

      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS habitos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          nome TEXT NOT NULL,
          frequencia TEXT NOT NULL,
          concluido INTEGER DEFAULT 0
        );
      `);
    }

    return db;
  } catch (error) {
    console.error('Erro ao abrir banco:', error);
    throw error;
  }
}

export async function buscarHabitos() {
  try {
    const database = await getDB();

    const habitos = await database.getAllAsync(
      'SELECT * FROM habitos ORDER BY id DESC'
    );

    return habitos;
  } catch (error) {
    console.error('Erro ao buscar hábitos:', error);
    return [];
  }
}

export async function criarHabito(nome, frequencia) {
  try {
    const database = await getDB();

    await database.runAsync(
      'INSERT INTO habitos (nome, frequencia, concluido) VALUES (?, ?, 0)',
      nome,
      frequencia
    );
  } catch (error) {
    console.error('Erro ao criar hábito:', error);
    throw error;
  }
}

export async function atualizarHabito(id, concluido) {
  try {
    const database = await getDB();

    await database.runAsync(
      'UPDATE habitos SET concluido = ? WHERE id = ?',
      concluido,
      id
    );
  } catch (error) {
    console.error('Erro ao atualizar hábito:', error);
    throw error;
  }
}

export async function deletarHabito(id) {
  try {
    const database = await getDB();

    await database.runAsync(
      'DELETE FROM habitos WHERE id = ?',
      id
    );
  } catch (error) {
    console.error('Erro ao deletar hábito:', error);
    throw error;
  }
}

export async function buscarEstatisticas() {
  try {
    const database = await getDB();
    const result = await database.getFirstAsync(
      'SELECT COUNT(*) as total, SUM(concluido) as concluidos FROM habitos'
    );
    return {
      total: result.total || 0,
      concluidos: result.concluidos || 0,
    };
  } catch (error) {
    console.error('Erro ao buscar estatísticas:', error);
    return { total: 0, concluidos: 0 };
  }
}
