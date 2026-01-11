import os
import sys

# --- 关键修复：解决 numpy 2.0 与旧版 pandas/numba 的兼容性问题 ---
os.environ['NPY_DISABLE_CPU_FEATURES'] = "AVX512F" 

import numpy as np
from img2table.document import Image as Img2TableImage
from PIL import Image as PILImage
from paddleocr import PaddleOCR
import pandas as pd
current_path = os.getcwd()
print("原始工作路径是:", current_path)
target_path = r"D:\xuexi\工作后\前端开发\数院篮球队\results"
os.chdir(target_path)
print(f"✅ 成功切换工作路径至: {target_path}")
# --- 配置部分 ---
RESULTS_DIR = "D:/xuexi/工作后/前端开发/数院篮球队/results"
OUTPUT_FILE = os.path.join(RESULTS_DIR, "比赛数据汇总.xlsx")

# --- 关键修复 1：确保结果目录存在 (放在最前面)---
if not os.path.exists(RESULTS_DIR):
    os.makedirs(RESULTS_DIR)
    print(f"✅ 已创建目录: {RESULTS_DIR}")

# 初始化 PaddleOCR
ocr_engine = PaddleOCR(use_angle_cls=True, lang='ch')


# 创建 Excel 写入器
with pd.ExcelWriter(OUTPUT_FILE, engine='openpyxl') as writer:
    print("当前工作路径是:", os.getcwd())
    # ==========================================================
    # 🔍 修改部分：读取所有图片文件
    # ==========================================================
    # 支持 png, jpg, jpeg 格式，不做格式过滤，只看后缀
    supported_extensions = ('.png', '.jpg', '.jpeg')
    
    image_files = [
        f for f in os.listdir(RESULTS_DIR)
        if f.lower().endswith(supported_extensions) # .lower() 确保大小写兼容
    ]

    # 可选：按文件名字母顺序排序
    image_files.sort()

    # --- 调试输出 ---
    if not image_files:
        print(f"❌ 警告: 在目录 {RESULTS_DIR} 中未找到任何图片文件")
    else:
        print(f"✅ 发现 {len(image_files)} 个图片文件: {image_files}")

    # 用于标记是否有数据被写入
    data_written = False

    for img_file in image_files:
        img_path = os.path.join(RESULTS_DIR, img_file)

        print(f"\n{'='*50}")
        print(f"🔄 开始处理图片: {img_file}")

        try:
            # 1. 使用 img2table 读取图片
            doc = Img2TableImage(img_path)
            tables = doc.extract_tables(implicit_rows=True, min_confidence=50)

            if not tables:
                print(f"❌ 警告: 在 {img_file} 中未检测到任何表格")
                continue

            # 假设每张图只有一个主表
            table = tables[0]
            
            # 2. 加载原图 (使用 PIL)
            pil_img = PILImage.open(img_path).convert('RGB') 

            # 3. 准备存储数据的列表
            ocr_data = []

            # --- 关键逻辑：遍历表格数据 ---
            for row_idx, row in enumerate(table['data']):
                row_text = []
                for col_idx, cell in enumerate(row):
                    if cell.get('value'):
                        bbox = cell['bbox']
                        x1, y1, x2, y2 = bbox['x1'], bbox['y1'], bbox['x2'], bbox['y2']
                        
                        # 裁剪图像
                        cell_img = pil_img.crop((x1, y1, x2, y2))

                        # 使用 PaddleOCR 识别
                        result = ocr_engine.ocr(np.array(cell_img), cls=False)
                        
                        # 解析结果
                        if result and len(result) > 0:
                            line_text = ""
                            for line in result:
                                if line and len(line) > 1:
                                    if isinstance(line[1], tuple):
                                        line_text += line[1][0] + " "
                                    else:
                                        line_text += line[1] + " "
                            row_text.append(line_text.strip())
                        else:
                            row_text.append("")
                    else:
                        row_text.append("")
                ocr_data.append(row_text)
                print(f"   ✅ 已处理第 {row_idx+1} 行")

            # 4. 写入 Excel
            # 使用文件名（去掉后缀）作为 sheet 名称
            sheet_name = os.path.splitext(img_file)[0]
            # Excel sheet 名称长度限制
            if len(sheet_name) > 31:
                sheet_name = sheet_name[:31]
                
            df = pd.DataFrame(ocr_data)
            df.to_excel(writer, sheet_name=sheet_name, index=False, header=False)
            print(f"🎉 数据已成功写入 '{sheet_name}'")
            
            data_written = True

        except Exception as e:
            print(f"💥 处理 {img_file} 时发生严重错误: {str(e)}")
            continue

    # --- 关键修复：防止空文件报错 ---
    if not data_written:
        print("ℹ️ 提示: 没有提取到任何有效数据。")
        warning_df = pd.DataFrame({"状态": ["未找到有效数据"], "提示": ["请检查图片中是否有表格"]})
        warning_df.to_excel(writer, sheet_name="提示", index=False)

print(f"\n{'='*50}")
print(f"🏆 所有图片处理完毕！")
print(f"文件已保存至: {OUTPUT_FILE}")