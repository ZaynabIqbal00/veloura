import os
import sys
import subprocess
import webbrowser
import time

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(base_dir, "backend")
    frontend_dir = os.path.join(base_dir, "frontend")

    print("=" * 60)
    print(" 🌸 VELOURA — Privacy-First Period & Cycle Tracking Web App")
    print("=" * 60)
    print("• Zero external API keys or cloud setup required")
    print("• Auto-initialized SQLite database (veloura.db)")
    print("• 3-month rich sample data pre-seeded")
    print("• Seamless browser LocalStorage fallback for Anonymous Guest Mode")
    print("-" * 60)

    # Check if user passed --dev to run both vite dev and backend
    dev_mode = "--dev" in sys.argv

    if dev_mode:
        print("Starting Backend (Port 8000) and Vite Dev Server (Port 5173)...")
        b_proc = subprocess.Popen([sys.executable, "-m", "uvicorn", "main:app", "--port", "8000", "--reload"], cwd=backend_dir)
        f_proc = subprocess.Popen(["npm", "run", "dev"], cwd=frontend_dir, shell=True)
        time.sleep(2)
        print("\n🌸 Veloura is running!")
        print("Frontend: http://localhost:5173")
        print("Backend:  http://localhost:8000\n")
        try:
            b_proc.wait()
            f_proc.wait()
        except KeyboardInterrupt:
            b_proc.terminate()
            f_proc.terminate()
    else:
        port = int(os.environ.get("PORT", 8000))
        print(f"Starting unified Veloura application on http://0.0.0.0:{port} ...")
        # Run backend which serves both API and static frontend bundle directly!
        sys.path.insert(0, backend_dir)
        os.chdir(backend_dir)
        import uvicorn
        from database import init_db
        init_db()
        print(f"\n🌸 Veloura Web App is live at: http://0.0.0.0:{port}")
        print("Press Ctrl+C to stop.\n")
        uvicorn.run("main:app", host="0.0.0.0", port=port)

if __name__ == "__main__":
    main()
