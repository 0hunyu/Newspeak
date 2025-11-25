import subprocess
import sys

def install_package(package):
    """패키지가 설치되어 있지 않으면 자동으로 설치"""
    try:
        __import__(package)
    except ImportError:
        print(f"{package} 패키지가 설치되어 있지 않습니다. 설치 중...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        print(f"{package} 설치 완료!")