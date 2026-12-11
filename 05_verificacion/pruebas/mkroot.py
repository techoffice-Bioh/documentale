# Carpeta de prueba para 05. Uso: py -I mkroot.py <carpeta destino (se crea)>
import sys, os, shutil, zipfile, datetime, re
import fitz, openpyxl, docx
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from PIL import Image

R = sys.argv[1]
shutil.rmtree(R, ignore_errors=True)
for d in ['RELEASED/REV/LEGACY', 'DC', 'VIEWS', 'sub/deep', '.oculta']:
    os.makedirs(f'{R}/{d}')

def pdf(path, pages=1, text='', links=(), layers=False, **save):
    d = fitz.open()
    for i in range(pages):
        p = d.new_page()
        p.insert_text((72, 72), f'{text} pagina {i + 1}', fontsize=14)
    p = d[0]
    if layers:
        a, b = d.add_ocg('Quote', on=True), d.add_ocg('Note', on=False)
        p.insert_text((72, 120), 'testo livello Quote', oc=a)
        p.insert_text((72, 140), 'testo livello Note', oc=b)
    for i, l in enumerate(links):
        l['from'] = fitz.Rect(72, 200 + i * 30, 400, 220 + i * 30)
        p.insert_text((72, 215 + i * 30), l.pop('label'), fontsize=11)
        p.insert_link(l)
    d.save(f'{R}/{path}', **save)

pdf('Indice_AD.pdf', text='INDICE', links=[{'kind': fitz.LINK_GOTOR, 'file': 'RELEASED/PF00001-01_INT-A.pdf', 'page': 0, 'label': 'macchina 1'}])
pdf('RELEASED/PF00001-01_INT-A.pdf', pages=3, text='PF00001-01', layers=True, links=[
    {'kind': fitz.LINK_GOTO, 'page': 2, 'label': 'interno p3'},
    {'kind': fitz.LINK_GOTOR, 'file': 'PF00002_REV-B.pdf', 'page': 1, 'label': 'a PF00002'},
    {'kind': fitz.LINK_GOTOR, 'file': 'manca.pdf', 'page': 0, 'label': 'rotto'},
    {'kind': fitz.LINK_URI, 'uri': 'https://example.com', 'label': 'web'},
    {'kind': fitz.LINK_LAUNCH, 'file': 'C:\\Windows\\notepad.exe', 'label': 'launch'},
    {'kind': fitz.LINK_GOTOR, 'file': '../VIEWS/vista.xlsx', 'page': 0, 'label': 'a xlsx'},
    {'kind': fitz.LINK_GOTOR, 'file': '../../fuori.pdf', 'page': 0, 'label': 'fuori'},
])
pdf('RELEASED/PF00002_REV-B.pdf', pages=2, text='PF00002')
pdf('RELEASED/GR001-XX_INT-A(PF00003-01,PF00003-02).pdf', text='GR001')
pdf('RELEASED/segreto.pdf', text='segreto', encryption=fitz.PDF_ENCRYPT_AES_256, user_pw='x', owner_pw='y')
pdf('RELEASED/nostampa.pdf', text='nostampa', encryption=fitz.PDF_ENCRYPT_AES_256, owner_pw='y', user_pw='',
    permissions=fitz.PDF_PERM_ACCESSIBILITY | fitz.PDF_PERM_COPY)
pdf('RELEASED/REV/PF00001-01_INT-0.pdf', text='vecchia')
pdf('RELEASED/REV/LEGACY/PF00001-01_OLD.PDF', text='legacy')
pdf('sub/deep/profondo.pdf', text='profondo')
pdf('.oculta/x.pdf'); pdf('.nascosto.pdf')
open(f'{R}/RELEASED/rotto.pdf', 'wb').write(b'%PDF-1.4 non valido')
open(f'{R}/altro.txt', 'w').write('x')
open(f'{R}/DC/~$blocco.docx', 'wb').write(b'x')
open(f'{R}/VIEWS/protetto.xlsx', 'wb').write(bytes.fromhex('D0CF11E0A1B11AE1') + b'\0' * 504)  # contenedor OLE = cifrado

open(f'{R}/ITEMS.csv', 'w', encoding='utf-8').write('code,description,unit\nPF00001-01,POMPA CENTRALE PROVA,Pz\nPF00002,BLOCCHETTO DEVIAZIONE,Pz\n'
                                                     'PF00003-02,"PERCHÉ ""SPECIALE"", VALVOLA",Pz\nPF00001,CODICE CORTO,Pz\n')
open(f'{R}/dati.csv', 'w', encoding='utf-8', newline='').write('codice;nota\r\n"A;1";"riga ""due""\r\naccapo"\r\nB;perché\r\n')
open(f'{R}/nota.md', 'w', encoding='utf-8').write('# Titolo nota\n\n<b>html crudo</b>\n\n- uno\n- due\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n'
                                                  '[al disegno](RELEASED/PF00002_REV-B.pdf) [web](https://example.com) [assoluto](C:/x.pdf)\n')

wb = openpyxl.Workbook(); ws = wb.active; ws.title = 'Uno'
ws['A1'] = 'Titolo unito'; ws.merge_cells('A1:C1')
ws['A2'] = datetime.date(2026, 3, 7); ws['B2'] = 3.5; ws['C2'] = 'testo'
ws['A3'] = 'PF00002'; ws['A3'].hyperlink = '../RELEASED/PF00002_REV-B.pdf'
ws['B3'] = 'vai a Due'; ws['B3'].hyperlink = '#Due!A1'
ws['C3'] = 'manca'; ws['C3'].hyperlink = '../RELEASED/manca.pdf'
ws.row_dimensions[4].hidden = True; ws['A4'] = 'riga nascosta'
wb.create_sheet('Due')['A1'] = 'secondo foglio'
h = wb.create_sheet('Nascosto'); h['A1'] = 'x'; h.sheet_state = 'hidden'
wb.save(f'{R}/VIEWS/vista.xlsx')

Image.new('RGB', (200, 80), (30, 120, 200)).save(f'{R}/_a.png'); Image.new('RGB', (100, 50), (200, 60, 30)).save(f'{R}/_b.png')
d = docx.Document()
d.add_paragraph('MODIFICA PROGETTO PROVA', style='Title')
d.add_heading('PANORAMICA', level=1)
d.add_paragraph('Testo con ').add_run('grassetto').bold = True
d.add_paragraph('primo punto', style='List Bullet')
t = d.add_table(rows=2, cols=2); t.cell(0, 0).text = 'cella A'; t.cell(1, 1).text = 'cella D'
d.add_picture(f'{R}/_a.png'); d.add_picture(f'{R}/_b.png')
p = d.add_paragraph()
rid = p.part.relate_to('../RELEASED/PF00002_REV-B.pdf', RT.HYPERLINK, is_external=True)
link = docx.oxml.parse_xml(f'<w:hyperlink xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
                           f'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="{rid}"><w:r><w:t>link al disegno</w:t></w:r></w:hyperlink>')
p._p.append(link)
d.sections[0].header.paragraphs[0].text = 'INTESTAZIONE NON MOSTRATA'
d.save(f'{R}/_tmp.docx'); os.remove(f'{R}/_a.png'); os.remove(f'{R}/_b.png')
# la segunda imagen pasa a ser EMF (E-53)
zin = zipfile.ZipFile(f'{R}/_tmp.docx'); zout = zipfile.ZipFile(f'{R}/DC/DC-001_Prova.docx', 'w', zipfile.ZIP_DEFLATED)
for i in zin.infolist():
    data = zin.read(i.filename); name = i.filename
    if name == 'word/media/image2.png': name = 'word/media/image2.emf'
    if name == 'word/_rels/document.xml.rels': data = data.replace(b'media/image2.png', b'media/image2.emf')
    if name == '[Content_Types].xml': data = data.replace(b'<Default Extension="png"', b'<Default Extension="emf" ContentType="image/x-emf"/><Default Extension="png"')
    zout.writestr(name, data)
zout.close(); zin.close(); os.remove(f'{R}/_tmp.docx')
for dp, dn, fn in os.walk(R):
    for f in fn: print(os.path.relpath(os.path.join(dp, f), R))
