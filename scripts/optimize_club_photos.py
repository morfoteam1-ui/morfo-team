"""Готовит фото клуба для сайта: WebP 640px (превью) и до 1600px (просмотр), без EXIF/GPS.

Запуск из корня репозитория:
    python scripts/optimize_club_photos.py "<папка с исходными фото>"

Нужен Pillow: pip install pillow
"""
import os
import sys

from PIL import Image, ImageOps

# имя исходного файла (без .jpg) -> имя на сайте (совпадает со slug в CLUB_PHOTOS в index.html)
PHOTOS = {
    '5195083087535537311': 'grossing-class',
    '5343837205363284849': 'grossing-student',
    '5274073583426674557': 'grossing-hood',
    '5274073583426674538': 'cassettes-row',
    '5274073583426674535': 'cassettes-strip',
    '5274073583426674530': 'processor-loading',
    '5274073583426674527': 'processor-basket',
    '5303197387289909344': 'microtome-sectioning',
    '5303197387289909313': 'microtome-students',
    '5343837205363284848': 'microscopy-group',
    '5303197387289909311': 'microscopy-atlas',
    '5406687656533940264': 'microscopy-desk',
    '5406687656533940273': 'microscopy-slides',
    '5406687656533940258': 'equipment-demo',
}

OUT_DIR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'club'))


def fit(img, width=None, long_side=None):
    """Уменьшает изображение до заданной ширины или длинной стороны, никогда не увеличивая."""
    w, h = img.size
    scale = min(1.0, width / w) if width else min(1.0, long_side / max(w, h))
    size = (round(w * scale), round(h * scale))
    return img if size == img.size else img.resize(size, Image.LANCZOS)


def main():
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(1)

    src_dir = sys.argv[1]
    os.makedirs(OUT_DIR, exist_ok=True)
    missing, total = [], 0

    for file_id, slug in PHOTOS.items():
        path = os.path.join(src_dir, file_id + '.jpg')
        if not os.path.exists(path):
            missing.append(path)
            continue
        with Image.open(path) as im:
            im = ImageOps.exif_transpose(im).convert('RGB')
            for suffix, kwargs in (('640', {'width': 640}), ('1600', {'long_side': 1600})):
                out = fit(im, **kwargs)
                out_path = os.path.join(OUT_DIR, f'{slug}-{suffix}.webp')
                out.save(out_path, 'WEBP', quality=78, method=6, exif=b'')
                size_kb = os.path.getsize(out_path) / 1024
                total += size_kb
                print(f'{slug}-{suffix}.webp  {out.size[0]}x{out.size[1]}  {size_kb:.0f} KB')

    print(f'\nГотово: {OUT_DIR}  (всего {total:.0f} KB)')
    if missing:
        print('Не найдены исходные файлы:', *missing, sep='\n  ')
        sys.exit(1)


if __name__ == '__main__':
    main()
