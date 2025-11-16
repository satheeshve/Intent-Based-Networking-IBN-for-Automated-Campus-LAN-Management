# Contributing to IBN Campus LAN

Thank you for your interest in contributing to the Intent-Based Networking project! This document provides guidelines for contributing.

## 🤝 How to Contribute

### Reporting Bugs

1. **Check existing issues** to avoid duplicates
2. **Use the bug report template**
3. **Include:**
   - Clear description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Environment details (OS, browser, Python version)

### Suggesting Features

1. **Open a feature request issue**
2. **Describe:**
   - The problem you're trying to solve
   - Your proposed solution
   - Alternative solutions considered
   - Benefits to users

### Pull Requests

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Make your changes**
4. **Test thoroughly**
5. **Commit**: `git commit -m 'Add amazing feature'`
6. **Push**: `git push origin feature/amazing-feature`
7. **Open a Pull Request**

## 📝 Code Style Guidelines

### Python (Backend)

```python
# Use PEP 8 style guide
# 4 spaces for indentation
# Max line length: 100 characters
# Docstrings for all functions

def parse_intent(intent_text):
    """
    Parse natural language intent into structured format.
    
    Args:
        intent_text (str): Natural language intent
        
    Returns:
        dict: Parsed intent with action, subject, target
    """
    pass
```

### JavaScript (Frontend)

```javascript
// Use ES6+ features
// 4 spaces for indentation
// camelCase for variables and functions
// PascalCase for classes

class IntentParser {
    /**
     * Parse user intent
     * @param {string} text - Intent text
     * @returns {Object} Parsed intent
     */
    parse(text) {
        // Implementation
    }
}
```

### CSS

```css
/* Use meaningful class names
   Follow BEM methodology when applicable
   Group related properties
   Use CSS variables for colors */

.glass-card {
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(20px);
    border-radius: var(--border-radius);
}
```

## 🧪 Testing Requirements

- Add tests for new features
- Ensure existing tests pass
- Test across browsers (Chrome, Firefox, Edge)
- Verify mobile responsiveness
- Check API endpoints with cURL/Postman

## 📚 Documentation

When adding features, update:

- `README.md` - If it affects setup or usage
- `API_DOCUMENTATION.md` - For new API endpoints
- `ARCHITECTURE.md` - For architectural changes
- Code comments - For complex logic

## 🎨 UI/UX Guidelines

- Maintain glassmorphism design aesthetic
- Use existing color variables
- Ensure smooth animations (60fps)
- Keep accessibility in mind (ARIA labels, keyboard navigation)
- Test on different screen sizes

## 🌿 Branch Naming

- `feature/` - New features
- `bugfix/` - Bug fixes
- `hotfix/` - Urgent fixes
- `docs/` - Documentation updates
- `refactor/` - Code refactoring

## 📋 Commit Message Format

```
type(scope): Brief description

Detailed explanation if needed

Fixes #123
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting, missing semicolons
- `refactor`: Code restructuring
- `test`: Adding tests
- `chore`: Maintenance

**Examples:**
```
feat(parser): Add support for bandwidth limiting intents
fix(topology): Resolve D3.js node dragging issue
docs(api): Update RESTCONF examples
```

## 🚀 Feature Ideas (Open for Contribution)

### High Priority
- [ ] AI-based NLP intent parser (using spaCy/transformers)
- [ ] WebSocket support for real-time updates
- [ ] PostgreSQL database integration
- [ ] Multi-vendor device support (Juniper, Arista)
- [ ] Advanced RBAC with fine-grained permissions

### Medium Priority
- [ ] Dark/Light theme toggle
- [ ] Export reports (PDF, Excel)
- [ ] Email notifications for policy changes
- [ ] Intent templates library
- [ ] Batch intent processing

### Low Priority
- [ ] Mobile app (React Native)
- [ ] Voice input for intents
- [ ] Grafana dashboard integration
- [ ] Kubernetes deployment manifests
- [ ] Docker Compose setup

## 🛠️ Development Setup

1. **Clone repository**
   ```bash
   git clone https://github.com/your-username/ibn-campus-lan.git
   cd ibn-campus-lan
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   # source venv/bin/activate  # Linux/Mac
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   pip install -r requirements-dev.txt  # Development dependencies
   ```

4. **Run development server**
   ```bash
   python backend/app.py
   ```

5. **Access at** `http://localhost:5000`

## 🔍 Code Review Checklist

Before submitting PR, ensure:

- [ ] Code follows style guidelines
- [ ] All tests pass
- [ ] No console errors/warnings
- [ ] Documentation updated
- [ ] Comments added for complex logic
- [ ] No hardcoded credentials
- [ ] Git history is clean (squash if needed)

## 📞 Communication

- **Issues**: For bugs and feature requests
- **Discussions**: For questions and ideas
- **Email**: For private matters

## 🏆 Recognition

Contributors will be acknowledged in:
- README.md Contributors section
- CHANGELOG.md for each release
- Project documentation

## ⚖️ License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for making IBN Campus LAN better! 🌟
