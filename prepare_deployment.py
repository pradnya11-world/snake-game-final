# -*- coding: utf-8 -*-
import os
import shutil
import subprocess
import sys
import time

def main():
    print("--- PREPARING DEPLOYMENT FOR GODADDY ---")
    
    # Get current directory
    root_dir = os.getcwd()
    public_dir = os.path.join(root_dir, 'public')
    dist_dir = os.path.join(root_dir, 'dist')
    
    # 1. Create 'public' folder if missing
    if not os.path.exists(public_dir):
        os.makedirs(public_dir)
        print(f"Created directory: {public_dir}")
        
    # 2. Find and move logo.png
    possible_logo_locs = [
        os.path.join(root_dir, 'logo.png'),
        os.path.join(root_dir, 'assets', 'logo.png')
    ]
    
    logo_dest = os.path.join(public_dir, 'logo.png')
    
    if not os.path.exists(logo_dest):
        for loc in possible_logo_locs:
            if os.path.exists(loc):
                try:
                    shutil.move(loc, logo_dest)
                    print(f"Moved logo from {loc} to {logo_dest}")
                    break
                except Exception as e:
                    print(f"Could not move logo: {e}")
    else:
        print("logo.png already exists in public folder.")

    # 3. Check for Node Modules (Install if missing)
    if not os.path.exists(os.path.join(root_dir, 'node_modules')):
        print("Installing dependencies (this may take a minute)...")
        npm_cmd = 'npm.cmd' if os.name == 'nt' else 'npm'
        subprocess.check_call([npm_cmd, 'install'], shell=True)

    # 4. Run Build
    print("Building project for production...")
    npm_cmd = 'npm.cmd' if os.name == 'nt' else 'npm'
    try:
        subprocess.check_call([npm_cmd, 'run', 'build'], shell=True)
        print("\n✅ BUILD SUCCESSFUL!")
    except subprocess.CalledProcessError:
        print("\n❌ BUILD FAILED.")
        print("Please ensure you have Node.js installed.")
        return

    # 5. Open the dist folder
    if os.path.exists(dist_dir):
        print(f"Opening folder: {dist_dir}")
        print("--> UPLOAD THE CONTENTS OF THIS FOLDER TO GODADDY <--")
        if os.name == 'nt':
            os.startfile(dist_dir)
        elif sys.platform == 'darwin':
            subprocess.call(['open', dist_dir])
        else:
            subprocess.call(['xdg-open', dist_dir])
    else:
        print("Error: dist folder was not created.")

if __name__ == "__main__":
    main()