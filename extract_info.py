import os
import json

# 무시할 폴더 및 파일 (분석에 불필요하거나 용량이 큰 폴더)
IGNORE_DIRS = {'.git', 'node_modules', '.next', 'build', 'dist', 'coverage', '.vercel', '.vscode'}
MAX_DEPTH = 3 # 폴더 구조를 탐색할 최대 깊이

def generate_tree(dir_path, prefix='', depth=0, out_file=None):
    if depth > MAX_DEPTH:
        return
    
    try:
        items = os.listdir(dir_path)
    except PermissionError:
        return

    # 폴더와 파일 분리 및 필터링
    dirs = [d for d in items if os.path.isdir(os.path.join(dir_path, d)) and d not in IGNORE_DIRS]
    files = [f for f in items if os.path.isfile(os.path.join(dir_path, f)) and f != 'extract_info.py']
    
    dirs.sort()
    files.sort()
    
    entries = dirs + files
    for i, entry in enumerate(entries):
        is_last = (i == len(entries) - 1)
        connector = "└── " if is_last else "├── "
        
        out_file.write(f"{prefix}{connector}{entry}\n")
        
        if entry in dirs:
            extension = "    " if is_last else "│   "
            generate_tree(os.path.join(dir_path, entry), prefix + extension, depth + 1, out_file)

def extract_package_info(project_path, out_file):
    pkg_path = os.path.join(project_path, 'package.json')
    if os.path.exists(pkg_path):
        with open(pkg_path, 'r', encoding='utf-8') as f:
            try:
                data = json.load(f)
                out_file.write(f"프로젝트 이름: {data.get('name', 'N/A')}\n")
                out_file.write("\n[Scripts]\n")
                out_file.write(json.dumps(data.get('scripts', {}), indent=2) + "\n")
                out_file.write("\n[Dependencies]\n")
                out_file.write(json.dumps(data.get('dependencies', {}), indent=2) + "\n")
                out_file.write("\n[Dev Dependencies]\n")
                out_file.write(json.dumps(data.get('devDependencies', {}), indent=2) + "\n\n")
            except json.JSONDecodeError:
                out_file.write("package.json 파일을 파싱할 수 없습니다.\n\n")
    else:
        out_file.write("package.json 파일이 존재하지 않습니다.\n\n")

def read_key_files(project_path, out_file):
    key_files = ['README.md', 'next.config.js', 'next.config.mjs', 'vite.config.ts', 'tsconfig.json']
    for file in key_files:
        file_path = os.path.join(project_path, file)
        if os.path.exists(file_path):
            out_file.write(f"\n--- {file} ---\n")
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read(1500) # 너무 길면 잘리도록 1500자 제한
                out_file.write(content)
                if len(content) == 1500:
                    out_file.write("\n... (중략) ...")
                out_file.write("\n" + "-"*30 + "\n")

def main():
    project_path = os.getcwd()
    output_filename = "project_analysis_data.txt"
    
    with open(output_filename, 'w', encoding='utf-8') as f:
        f.write("=== 프로젝트 초기 분석 데이터 ===\n\n")
        
        f.write("## 1. 패키지 및 환경 정보 (package.json)\n")
        extract_package_info(project_path, f)
        f.write("\n" + "="*50 + "\n\n")
        
        f.write("## 2. 프로젝트 디렉토리 구조 (Max Depth: 3)\n")
        f.write(f"{os.path.basename(project_path)}/\n")
        generate_tree(project_path, out_file=f)
        f.write("\n" + "="*50 + "\n\n")
        
        f.write("## 3. 주요 설정 파일 컨텍스트\n")
        read_key_files(project_path, f)
        
    print(f"✅ 분석 데이터 추출 완료! 생성된 '{output_filename}' 파일의 내용을 복사해서 전달해주세요.")

if __name__ == '__main__':
    main()