/** Local integration adapter for D1's direct-SQL API. This runs actual SQLite,
 * not an in-memory replacement of room logic or a mock HTTP endpoint. */
import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
class Statement{
 constructor(db,sql,params=[]){this.db=db;this.sql=sql;this.params=params;}
 bind(...params){return new Statement(this.db,this.sql,params);}
 first(column){const row=this.db.prepare(this.sql).get(...this.params)??null;return column?row?.[column]??null:row;}
 all(){return {success:true,results:this.db.prepare(this.sql).all(...this.params)};}
 run(){const info=this.db.prepare(this.sql).run(...this.params);return {success:true,meta:{changes:Number(info.changes),last_row_id:Number(info.lastInsertRowid)}};}
}
export class LocalD1{
 constructor(file=':memory:'){this.db=new DatabaseSync(file);this.db.exec('PRAGMA foreign_keys=ON');}
 migrate(){const file=fileURLToPath(new URL('../drizzle/0000_online_rooms.sql',import.meta.url));this.db.exec(fs.readFileSync(file,'utf8'));}
 prepare(sql){return new Statement(this.db,sql);}
 batch(statements){this.db.exec('BEGIN IMMEDIATE');try{const results=statements.map(s=>s.run());this.db.exec('COMMIT');return results;}catch(e){this.db.exec('ROLLBACK');throw e;}}
 close(){this.db.close();}
}
