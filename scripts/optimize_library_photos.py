"""Готовит фото препаратов гисто-библиотеки: WebP 320 и 480px (карточка) и до 1600px (просмотр), без EXIF.

Запуск из корня репозитория:
    python scripts/optimize_library_photos.py "<папка с исходными фото>"

Нужен Pillow: pip install pillow
"""
import os
import sys

from PIL import Image, ImageOps

from optimize_club_photos import fit

# имя исходного файла (без .jpg) -> имя на сайте (совпадает с photos в LIB_SLIDES в index.html)
# фото внутри препарата идут от малого увеличения к большому
PHOTOS = {
    '22-68604-pochka-krysy': 'kidney-1',
    '15-68597-pochka': 'kidney-2',
    '14-68596-pochka': 'kidney-3',
    '23-68605-pochka-krysy': 'kidney-4',
    '13-68595-pochka': 'kidney-5',
    '10-68592-mozzhechok': 'cerebellum-1',
    '09-68591-mozzhechok': 'cerebellum-2',
    '19-68601-semenniki-krysy': 'testis-1',
    '11-68593-kozha': 'skin-1',
    '12-68594-kozha': 'skin-2',
    '21-68603-legkie-krysy': 'lung-1',
    '01-68583-legkoe': 'lung-2',
    '03-68585-mozg': 'brain-1',
    '05-68587-dno-zheludka': 'stomach-fundus-1',
    '06-68588-dno-zheludka': 'stomach-fundus-2',
    '16-68598-pischevod-zheludok-mesto-perehoda-krysy': 'gastroesophageal-1',
    '07-68589-pzhzh': 'pancreas-1',
    '08-68590-pzhzh': 'pancreas-2',
    '04-68586-serdechnaya-myshca': 'myocardium-1',
    '02-68584-muscle': 'skeletal-muscle-1',
    '17-68599-hvost-krysy': 'tail-1',
    '18-68600-predstatelnaya-zheleza-krysy': 'prostate-1',
    '24-68606-nadpochechniki-krysy': 'adrenal-1',
    '25-68607-nadpochechniki-krysy': 'adrenal-2',
}

OUT_DIR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'library'))


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(1)

    src_dir = sys.argv[1]
    os.makedirs(OUT_DIR, exist_ok=True)
    missing, total = [], 0

    for name, slug in PHOTOS.items():
        path = os.path.join(src_dir, name + '.jpg')
        if not os.path.exists(path):
            missing.append(path)
            continue
        with Image.open(path) as im:
            im = ImageOps.exif_transpose(im).convert('RGB')
            # карточка в сетке ~220px шириной: 320px — для обычных экранов, 480px — для плотных (телефоны)
            for suffix, kwargs, quality in (('320', {'width': 320}, 72), ('480', {'width': 480}, 72),
                                            ('1600', {'long_side': 1600}, 78)):
                out = fit(im, **kwargs)
                out_path = os.path.join(OUT_DIR, f'{slug}-{suffix}.webp')
                out.save(out_path, 'WEBP', quality=quality, method=6, exif=b'')
                size_kb = os.path.getsize(out_path) / 1024
                total += size_kb
                print(f'{slug}-{suffix}.webp  {out.size[0]}x{out.size[1]}  {size_kb:.0f} KB')

    print(f'\nГотово: {OUT_DIR}  (всего {total:.0f} KB)')
    if missing:
        print('Не найдены исходные файлы:', *missing, sep='\n  ')
        sys.exit(1)


if __name__ == '__main__':
    main()
