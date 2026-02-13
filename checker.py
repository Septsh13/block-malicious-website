import requests
import csv

API_KEY = 'b08753e41ef61863bd3a2e667cc093b41ca12b3b6232be34dfa352a39a9fec55'

def check_url(url):
    params = {'apikey': API_KEY, 'resource': url}
    response = requests.get('https://www.virustotal.com/vtapi/v2/url/report', params=params)
    result = response.json()
    if result.get('response_code') == 1:
        if result['positives'] > 0:
            return f"{url} is MALICIOUS"
        else:
            return f"{url} is SAFE"
    return "Error checking URL"

def check_bulk_urls(file_path):
    with open(file_path, 'r') as f:
        urls = f.read().splitlines()
    report = []
    for url in urls:
        status = check_url(url)
        report.append([url, status])
    with open('reports/report.csv', 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['URL', 'Status'])
        writer.writerows(report)
    return "Report saved in reports/report.csv"