// Instalación portátil para Windows x64. No modifica los servicios del equipo.
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,unlinkSync} from 'node:fs'
import {createHash} from 'node:crypto'
mkdirSync('.local',{recursive:true})
const zip='.local/mysql.zip'
const name='mysql-8.4.11-winx64'
execFileSync('curl.exe',['-fL','--retry','2','https://cdn.mysql.com/Downloads/MySQL-8.4/'+name+'.zip','-o',zip],{stdio:'inherit'})
const hash=createHash('sha256').update(readFileSync(zip)).digest('hex')
if(hash!=='a492371d687d2bab088b0062581144a0044b8964baefdf4faa579292b423d25c')throw Error('El archivo descargado no coincide con la versión probada.')
execFileSync('tar.exe',['-xf',zip,'-C','.local','--strip-components','1',...['bin','share','lib/plugin','lib/private','LICENSE'].map(path=>name+'/'+path)],{stdio:'inherit'})
unlinkSync(zip)
