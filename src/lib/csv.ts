export function downloadCsv(filename:string, rows:(string|number)[][]) {
 const cell=(value:string|number)=>`"${String(value).replace(/^[=+@\-\t\r]/,'\'$&').replaceAll('"','""')}"`;
 const blob=new Blob(['\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'});
 const url=URL.createObjectURL(blob); const link=document.createElement('a');link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
