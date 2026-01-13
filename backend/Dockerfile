# 📦 Image PHP avec extensions nécessaires
FROM php:8.2-cli

# 📥 Installer dépendances système
RUN apt-get update && apt-get install -y \
    unzip \
    libzip-dev \
    libonig-dev \
    libxml2-dev \
    libssl-dev \
    pkg-config \
    git \
    && docker-php-ext-install pdo pdo_mysql

# 📦 Installer l'extension MongoDB
RUN pecl install mongodb-1.16.0 && docker-php-ext-enable mongodb

# 📁 Dossier de travail
WORKDIR /var/www/html

# 📋 Copier le code backend
COPY . /var/www/html

# 📥 Installer Composer + dépendances
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
RUN composer install

# 🔥 Exposer port 8000
EXPOSE 8000

# 🚀 Lancer le serveur PHP en écoutant toutes les IPs
CMD ["php", "-S", "0.0.0.0:8000", "-t", "public"]
