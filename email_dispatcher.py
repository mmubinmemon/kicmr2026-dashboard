#!/usr/bin/env python3
"""
KICMR 2026 Bulk Email Dispatcher Core
This script processes email queues exported from the KAMP Admin Portal
and dispatches highly formatted, secure HTML emails via institutional/personal SMTP.
"""

import os
import sys
import json
import time
import smtplib
import getpass
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

def print_header():
    print("=" * 65)
    print("      KICMR 2026 - AUTOMATED EMAIL DISPATCHER ENGINE (SMTP)")
    print("=" * 65)
    print("Status: Offline Mode (Ready to process queue)")
    print("-" * 65)

def load_queue_file(file_path):
    if not os.path.exists(file_path):
        print(f"[!] Error: The specified queue file could not be found: {file_path}")
        return None
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
            return data
    except Exception as e:
        print(f"[!] Error reading JSON file: {e}")
        return None

def run_dry_run(queue):
    print("\n[+] STAGE 1: INITIATING SAFE DRY-RUN (No emails will be sent)")
    print(f"[i] Total recipients found in queue: {len(queue)}")
    print("-" * 65)
    
    # Showcase preview of the first email for confirmation
    if len(queue) > 0:
        first = queue[0]
        print(f"SAMPLE PREVIEW (Recipient 1 of {len(queue)}):")
        print(f"  To:       {first.get('name')} <{first.get('email')}>")
        print(f"  Subject:  {first.get('subject')}")
        print("  Body HTML (First 150 characters):")
        body = first.get('body', '')
        # Clean HTML display for CLI preview
        clean_body = body.replace("<br>", "\n").replace("<br/>", "\n").replace("<ul>", "").replace("</ul>", "").replace("<li>", "* ").replace("</li>", "\n").replace("<b>", "").replace("</b>", "")
        preview_text = clean_body[:250].strip()
        print(f"    {preview_text}...")
        print("    [Remaining text hidden]")
    print("-" * 65)
    print("[✓] Dry-run completed successfully.")

def get_smtp_credentials():
    print("\n[+] STAGE 2: CONFIGURING SMTP CONNECTION SECURITY")
    print("Choose your email provider preset:")
    print("  1. Gmail (Requires App Password)")
    print("  2. Outlook / Office 365")
    print("  3. Custom Institutional SMTP")
    
    choice = input("Select option (1-3): ").strip()
    
    host = ""
    port = 587
    
    if choice == "1":
        host = "smtp.gmail.com"
        port = 587
    elif choice == "2":
        host = "smtp.office365.com"
        port = 587
    else:
        host = input("Enter SMTP Server Host (e.g. smtp.kasbit.edu.pk): ").strip()
        try:
            port = int(input("Enter SMTP Port (usually 587 for TLS, or 465 for SSL): ").strip())
        except ValueError:
            print("[!] Invalid port. Defaulting to 587.")
            port = 587
            
    sender_email = input("Enter sender email address: ").strip()
    sender_name = input("Enter sender display name (default: KICMR Secretariat): ").strip() or "KICMR Secretariat"
    
    print(f"[i] Passwords are hidden during keyboard typing for safety.")
    password = getpass.getpass("Enter email password or app token: ")
    
    return {
        "host": host,
        "port": port,
        "email": sender_email,
        "name": sender_name,
        "password": password
    }

def test_smtp_connection(config):
    print("\n[+] STAGE 3: ESTABLISHING SMTP PORT SHAKE-HAND...")
    try:
        server = smtplib.SMTP(config["host"], config["port"])
        server.ehlo()
        server.starttls()  # Upgrade connection to secure TLS
        server.ehlo()
        server.login(config["email"], config["password"])
        print("[✓] SMTP login credentials authenticated successfully! Connection active.")
        return server
    except Exception as e:
        print(f"[!] Authentication Error: Failed to login. Details: {e}")
        return None

def dispatch_queue(server, queue, config):
    print(f"\n[+] STAGE 4: DISPATCHING {len(queue)} EMAILS IN QUEUE...")
    sent_count = 0
    failed_count = 0
    
    # 1.5 seconds delay between emails to respect SMTP server limits and prevent spam blocks
    delay_sec = 1.5 
    
    for i, item in enumerate(queue):
        recipient_name = item.get("name")
        recipient_email = item.get("email")
        subject = item.get("subject")
        body_html = item.get("body")
        
        print(f"[{i+1}/{len(queue)}] Mailing: {recipient_name} <{recipient_email}>... ", end="")
        
        try:
            # Create MIME Multipart message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f'"{config["name"]}" <{config["email"]}>'
            msg['To'] = f'"{recipient_name}" <{recipient_email}>'
            
            # Create plain-text alternative
            plain_text = body_html.replace("<br>", "\n").replace("<br/>", "\n").replace("<[^>]+>", "")
            part1 = MIMEText(plain_text, 'plain')
            part2 = MIMEText(body_html, 'html')
            
            msg.attach(part1)
            msg.attach(part2)
            
            # Send message
            server.sendmail(config["email"], recipient_email, msg.as_string())
            print("SENT [✓]")
            sent_count += 1
            
            # Rate limiting delay
            if i < len(queue) - 1:
                time.sleep(delay_sec)
                
        except Exception as e:
            print(f"FAILED [!] -> Error: {e}")
            failed_count += 1
            
    return sent_count, failed_count

def main():
    print_header()
    
    # Get queue file path from args or input
    file_path = ""
    if len(sys.argv) > 1:
        file_path = sys.argv[1]
    else:
        file_path = input("Enter path to exported JSON mail queue file: ").strip().strip('"')
        
    data = load_queue_file(file_path)
    if not data:
        input("\nPress Enter to exit...")
        sys.exit(1)
        
    queue = data.get("queue", [])
    if not queue:
        print("[!] Error: The specified queue file contains no recipients.")
        input("\nPress Enter to exit...")
        sys.exit(1)
        
    # Phase 1: Dry run
    run_dry_run(queue)
    
    # Prompt for confirmation before SMTP logging
    confirm = input("\nDo you want to proceed and set up the active SMTP mailer? (yes/no): ").strip().lower()
    if confirm not in ['y', 'yes']:
        print("[i] Cancelled by user. Exiting safely.")
        sys.exit(0)
        
    # Phase 2: SMTP setup
    config = get_smtp_credentials()
    
    # Phase 3: Login test
    server = test_smtp_connection(config)
    if not server:
        print("[!] Connection could not be opened. Exiting.")
        input("\nPress Enter to exit...")
        sys.exit(1)
        
    # Prompt for final dispatch trigger
    final_confirm = input(f"\nCRITICAL: Ready to bulk deliver {len(queue)} emails to actual recipients. Proceed? (yes/no): ").strip().lower()
    if final_confirm not in ['y', 'yes']:
        print("[i] Discarding session. Closing connections.")
        server.quit()
        sys.exit(0)
        
    # Phase 4: Send emails
    start_time = time.time()
    sent, failed = dispatch_queue(server, queue, config)
    
    # Close SMTP session
    try:
        server.quit()
    except:
        pass
        
    elapsed = time.time() - start_time
    print("\n" + "=" * 65)
    print("                        DISPATCH SUMMARY")
    print("=" * 65)
    print(f"  Total Processed: {len(queue)}")
    print(f"  Successfully Sent: {sent}")
    print(f"  Failed Delivery:   {failed}")
    print(f"  Time Elapsed:      {elapsed:.1f} seconds")
    print("=" * 65)
    print("[✓] Process completed. Thank you for using KAMP 2026 Engine.")
    input("\nPress Enter to exit...")

if __name__ == "__main__":
    main()
