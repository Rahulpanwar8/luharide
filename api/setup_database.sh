#!/bin/bash

echo "LuhaRide Database Setup Script"
echo "=============================="
echo ""

# Check if MySQL/MariaDB is running
if ! systemctl is-active --quiet mysql && ! systemctl is-active --quiet mariadb; then
    echo "❌ MySQL/MariaDB is not running. Please start it first:"
    echo "   sudo systemctl start mysql"
    echo "   or"
    echo "   sudo systemctl start mariadb"
    exit 1
fi

echo "✅ MySQL/MariaDB is running"
echo ""

# Try different ways to connect to MySQL
echo "Attempting to connect to MySQL..."

# Method 1: Try with root user (no password)
echo "Trying root user without password..."
if mysql -u root -e "SELECT 1;" 2>/dev/null; then
    echo "✅ Connected as root (no password)"
    mysql -u root < setup_database.sql
    echo "✅ Database setup completed successfully!"
    exit 0
fi

# Method 2: Try with root user (with password prompt)
echo "Trying root user with password..."
if mysql -u root -p < setup_database.sql; then
    echo "✅ Database setup completed successfully!"
    exit 0
fi

# Method 3: Try with current system user
echo "Trying with current system user..."
if mysql -u $(whoami) -e "SELECT 1;" 2>/dev/null; then
    echo "✅ Connected as $(whoami)"
    mysql -u $(whoami) < setup_database.sql
    echo "✅ Database setup completed successfully!"
    exit 0
fi

# Method 4: Try with sudo
echo "Trying with sudo..."
if sudo mysql < setup_database.sql; then
    echo "✅ Database setup completed successfully!"
    exit 0
fi

echo ""
echo "❌ Could not connect to MySQL/MariaDB automatically."
echo ""
echo "Please run the following command manually:"
echo "   mysql -u root -p < setup_database.sql"
echo ""
echo "Or if you know your MySQL root password, run:"
echo "   mysql -u root -p"
echo "   Then copy and paste the contents of setup_database.sql"
echo ""
echo "Alternative: If you have a different MySQL user with admin privileges:"
echo "   mysql -u YOUR_USERNAME -p < setup_database.sql"
