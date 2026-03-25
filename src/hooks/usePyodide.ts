import { useState, useEffect } from 'react';

export function usePyodide() {
  const [pyodide, setPyodide] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const loadPyodide = async () => {
      try {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js';
        script.async = true;
        document.body.appendChild(script);

        script.onload = async () => {
          if (!isMounted) return;
          try {
            const pyodideInstance = await (window as any).loadPyodide({
              indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/',
            });
            await pyodideInstance.loadPackage('micropip');
            const micropip = pyodideInstance.pyimport('micropip');
            
            // Install dependencies manually to avoid failing on non-pure packages
            await pyodideInstance.runPythonAsync(`
import micropip
import sys
from unittest.mock import MagicMock

# Mock missing modules so imports don't fail
def mock_module(name, is_package=False):
    m = MagicMock()
    m.__spec__ = None
    if is_package:
        m.__path__ = []
    sys.modules[name] = m

mock_module('ghostscript')
mock_module('selenium', True)
mock_module('selenium.common', True)
mock_module('selenium.common.exceptions')
mock_module('selenium.webdriver', True)
mock_module('selenium.webdriver.chrome', True)
mock_module('selenium.webdriver.chrome.service')
mock_module('selenium.webdriver.common', True)
mock_module('selenium.webdriver.common.by')
mock_module('selenium.webdriver.support', True)
mock_module('selenium.webdriver.support.ui')
mock_module('selenium.webdriver.support.expected_conditions')
mock_module('webdriver_manager', True)
mock_module('webdriver_manager.chrome')
mock_module('screeninfo')
mock_module('graphviz')
mock_module('watchdog', True)
mock_module('watchdog.observers')
mock_module('watchdog.events')

import importlib.resources
_original_files = importlib.resources.files
def _patched_files(package):
    if package == 'hovercraft.generate':
        package = 'hovercraft'
    return _original_files(package)
importlib.resources.files = _patched_files

await micropip.install(['docutils', 'lxml', 'svg.path', 'pygments', 'beautifulsoup4', 'soupsieve', 'wheel'], deps=False)

try:
    await micropip.install('prezentprogramo', deps=False)
except Exception as e:
    print("Failed to install prezentprogramo, trying hovercraft", e)
    await micropip.install('hovercraft', deps=False)

# Define the presentation generation function
`);

            pyodideInstance.runPython(`
import os
import shutil
import base64
from bs4 import BeautifulSoup

def generate_presentation(rst_content):
    if not os.path.exists('/tmp/presentation'):
        os.makedirs('/tmp/presentation')
        
    output_dir = '/tmp/presentation/output'
    if os.path.exists(output_dir):
        shutil.rmtree(output_dir)
    
    with open('/tmp/presentation/input.rst', 'w') as f:
        f.write(rst_content)
        
    try:
        try:
            from prezentprogramo import main as pp_main
        except ImportError:
            from prezentprogramo.__main__ import main as pp_main
        try:
            pp_main(['/tmp/presentation/input.rst', '/tmp/presentation/output'])
        except SystemExit:
            pass
    except ImportError:
        try:
            from hovercraft import main as hc_main
        except ImportError:
            from hovercraft.__main__ import main as hc_main
        try:
            hc_main(['/tmp/presentation/input.rst', '/tmp/presentation/output'])
        except SystemExit:
            pass
        
    output_dir = '/tmp/presentation/output'
    if not os.path.exists(output_dir):
        return "Error: Output directory not created."
        
    with open(os.path.join(output_dir, 'index.html'), 'r') as f:
        html = f.read()
        
    soup = BeautifulSoup(html, 'html.parser')
    
    for link in soup.find_all('link', rel='stylesheet'):
        href = link.get('href')
        if href and not href.startswith('http'):
            css_path = os.path.join(output_dir, href)
            if os.path.exists(css_path):
                with open(css_path, 'r') as f:
                    css = f.read()
                style = soup.new_tag('style')
                style.string = css
                link.replace_with(style)
                
    for script in soup.find_all('script'):
        src = script.get('src')
        if src and not src.startswith('http'):
            js_path = os.path.join(output_dir, src)
            if os.path.exists(js_path):
                with open(js_path, 'r') as f:
                    js = f.read()
                new_script = soup.new_tag('script')
                new_script.string = js
                script.replace_with(new_script)
                
    for img in soup.find_all('img'):
        src = img.get('src')
        if src and not src.startswith('data:') and not src.startswith('http'):
            img_path = os.path.join(output_dir, src)
            if os.path.exists(img_path):
                with open(img_path, 'rb') as f:
                    img_data = f.read()
                ext = os.path.splitext(src)[1][1:]
                if ext == 'svg':
                    ext = 'svg+xml'
                elif ext == 'jpg':
                    ext = 'jpeg'
                b64 = base64.b64encode(img_data).decode('utf-8')
                img['src'] = f'data:image/{ext};base64,{b64}'
                
    for source in soup.find_all('source'):
        src = source.get('src')
        if src and not src.startswith('data:') and not src.startswith('http'):
            vid_path = os.path.join(output_dir, src)
            if os.path.exists(vid_path):
                with open(vid_path, 'rb') as f:
                    vid_data = f.read()
                ext = os.path.splitext(src)[1][1:]
                b64 = base64.b64encode(vid_data).decode('utf-8')
                source['src'] = f'data:video/{ext};base64,{b64}'
                
    return str(soup)
`);
            
            if (isMounted) {
              setPyodide(pyodideInstance);
              setIsLoading(false);
            }
          } catch (err: any) {
            if (isMounted) {
              setError(err.message);
              setIsLoading(false);
            }
          }
        };
      } catch (err: any) {
        if (isMounted) {
          setError(err.message);
          setIsLoading(false);
        }
      }
    };
    
    if (!(window as any).loadPyodide) {
      loadPyodide();
    } else {
      // Already loaded script
      loadPyodide(); // Actually we should check if pyodide is already initialized, but this is fine for now
    }
    
    return () => { isMounted = false; };
  }, []);

  return { pyodide, isLoading, error };
}
