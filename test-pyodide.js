import { loadPyodide } from 'pyodide';

async function test() {
  const pyodide = await loadPyodide();
  await pyodide.loadPackage('micropip');
  
  try {
    await pyodide.runPythonAsync(`
import micropip
await micropip.install(['docutils', 'lxml', 'pygments', 'packaging', 'graphviz', 'svg.path'])
await micropip.install('prezentprogramo', deps=False)

import sys
import types
watchdog = types.ModuleType('watchdog')
watchdog.events = types.ModuleType('watchdog.events')
watchdog.observers = types.ModuleType('watchdog.observers')
watchdog.observers.Observer = type('Observer', (), {})
watchdog.events.FileSystemEventHandler = type('FileSystemEventHandler', (), {})
sys.modules['watchdog'] = watchdog
sys.modules['watchdog.events'] = watchdog.events
sys.modules['watchdog.observers'] = watchdog.observers

selenium = types.ModuleType('selenium')
selenium.__path__ = []
selenium.webdriver = types.ModuleType('selenium.webdriver')
selenium.webdriver.__path__ = []
selenium.webdriver.chrome = types.ModuleType('selenium.webdriver.chrome')
selenium.webdriver.chrome.__path__ = []
selenium.webdriver.chrome.service = types.ModuleType('selenium.webdriver.chrome.service')
selenium.webdriver.chrome.service.Service = type('Service', (), {})
selenium.webdriver.chrome.options = types.ModuleType('selenium.webdriver.chrome.options')
selenium.webdriver.chrome.options.Options = type('Options', (), {})

selenium.webdriver.support = types.ModuleType('selenium.webdriver.support')
selenium.webdriver.support.__path__ = []
selenium.webdriver.support.ui = types.ModuleType('selenium.webdriver.support.ui')
selenium.webdriver.support.ui.WebDriverWait = type('WebDriverWait', (), {})
selenium.webdriver.support.expected_conditions = types.ModuleType('selenium.webdriver.support.expected_conditions')
selenium.webdriver.support.expected_conditions.staleness_of = lambda x: x

selenium.webdriver.common = types.ModuleType('selenium.webdriver.common')
selenium.webdriver.common.__path__ = []
selenium.webdriver.common.by = types.ModuleType('selenium.webdriver.common.by')
selenium.webdriver.common.by.By = type('By', (), {})

selenium.common = types.ModuleType('selenium.common')
selenium.common.__path__ = []
selenium.common.exceptions = types.ModuleType('selenium.common.exceptions')
selenium.common.exceptions.TimeoutException = type('TimeoutException', (Exception,), {})

webdriver_manager = types.ModuleType('webdriver_manager')
webdriver_manager.__path__ = []
webdriver_manager.chrome = types.ModuleType('webdriver_manager.chrome')
webdriver_manager.chrome.ChromeDriverManager = type('ChromeDriverManager', (), {})

screeninfo = types.ModuleType('screeninfo')
screeninfo.get_monitors = lambda: []

sys.modules['selenium'] = selenium
sys.modules['selenium.webdriver'] = selenium.webdriver
sys.modules['selenium.webdriver.chrome'] = selenium.webdriver.chrome
sys.modules['selenium.webdriver.chrome.service'] = selenium.webdriver.chrome.service
sys.modules['selenium.webdriver.chrome.options'] = selenium.webdriver.chrome.options
sys.modules['selenium.webdriver.support'] = selenium.webdriver.support
sys.modules['selenium.webdriver.support.ui'] = selenium.webdriver.support.ui
sys.modules['selenium.webdriver.support.expected_conditions'] = selenium.webdriver.support.expected_conditions
sys.modules['selenium.webdriver.common'] = selenium.webdriver.common
sys.modules['selenium.webdriver.common.by'] = selenium.webdriver.common.by
sys.modules['selenium.common'] = selenium.common
sys.modules['selenium.common.exceptions'] = selenium.common.exceptions
sys.modules['webdriver_manager'] = webdriver_manager
sys.modules['webdriver_manager.chrome'] = webdriver_manager.chrome
sys.modules['screeninfo'] = screeninfo
    `);
    console.log('Installed prezentprogramo and deps');
    
    // Test importing prezentprogramo
    await pyodide.runPythonAsync(`
import hovercraft
print(hovercraft.__file__)
    `);
  } catch (e) {
    console.error('Failed to install', e);
  }
}

test();
