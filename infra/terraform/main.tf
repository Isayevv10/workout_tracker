terraform {
  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = "~> 2.0"
    }
  }
}

provider "digitalocean" {
  token = var.do_token
}

resource "digitalocean_ssh_key" "default" {
  name       = "workout-tracker-key"
  public_key = file(pathexpand("~/.ssh/id_ed25519.pub"))
}

resource "digitalocean_droplet" "api" {
  name     = "workout-tracker"
  region   = "ams3"
  size     = "s-1vcpu-1gb"
  image    = "ubuntu-24-04-x64"
  ssh_keys = [ digitalocean_ssh_key.default.fingerprint,
    digitalocean_ssh_key.deploy.fingerprint,]
}

output "server_ip" {
  value = digitalocean_droplet.api.ipv4_address
}

resource "digitalocean_ssh_key" "deploy" {
  name       = "github-actions-key"
  public_key = file(pathexpand("~/.ssh/workout_deploy.pub"))
}