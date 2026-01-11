import json

def json_to_markdown(json_file_path, md_file_path):
    # 读取JSON文件
    with open(json_file_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    md_content = "# 篮球队数据统计\n\n"
    
    # 处理每个表格
    for sheet_name, sheet_data in data.items():
        if not sheet_data:
            continue
        
        md_content += f"## {sheet_name}\n\n"
        
        # 获取表头（第一行的键）
        headers = list(sheet_data[0].keys())
        
        # 创建表格头
        md_content += "| " + " | ".join(headers) + " |\n"
        md_content += "| " + " | ".join(["---"] * len(headers)) + " |\n"
        
        # 添加表格内容
        for row in sheet_data:
            row_values = []
            for header in headers:
                value = row.get(header, "")
                # 确保所有值都是字符串
                row_values.append(str(value))
            md_content += "| " + " | ".join(row_values) + " |\n"
        
        md_content += "\n"
    
    # 保存为Markdown文件
    with open(md_file_path, 'w', encoding='utf-8') as f:
        f.write(md_content)
    
    print(f"转换完成！Markdown文件已保存至：{md_file_path}")

if __name__ == "__main__":
    json_file = "basketball_data.json"
    md_file = "basketball_data.md"
    json_to_markdown(json_file, md_file)
