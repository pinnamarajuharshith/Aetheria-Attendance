packer {
  required_plugins {
    virtualbox = {
      version = ">= 1.0.5"
      source  = "github.com/hashicorp/virtualbox"
    }
  }
}

source "virtualbox-iso" "alpine" {
  vm_name              = "aetheria-os-v2"
  guest_os_type        = "Linux26_64"
  iso_url              = "https://dl-cdn.alpinelinux.org/alpine/v3.18/releases/x86_64/alpine-standard-3.18.4-x86_64.iso"
  iso_checksum         = "file:https://dl-cdn.alpinelinux.org/alpine/v3.18/releases/x86_64/alpine-standard-3.18.4-x86_64.iso.sha256"
  disk_size            = 2000
  memory               = 1024
  cpus                 = 2
  http_directory       = "http"
  ssh_username         = "root"
  ssh_password         = "aetheria"
  ssh_timeout          = "20m"
  format               = "ova"
  output_directory     = "output-aetheria"
  shutdown_command     = "poweroff"
  headless             = false
  
  # Boot commands to trigger automated Alpine install
  boot_wait = "20s"
  boot_command = [
    "root<enter><wait>",
    "setup-interfaces -a -r<enter><wait5>",
    "ifup eth0<enter><wait5>",
    "setup-sshd -c openssh<enter><wait5>",
    "echo 'PermitRootLogin yes' >> /etc/ssh/sshd_config<enter>",
    "rc-service sshd restart<enter><wait>",
    "echo 'root:aetheria' | chpasswd<enter><wait>",
    "wget http://{{ .HTTPIP }}:{{ .HTTPPort }}/answers<enter><wait>",
    "setup-alpine -f answers<enter><wait30>",
    "aetheria<enter><wait>",
    "aetheria<enter><wait5>",
    "reboot<enter>"
  ]
}

build {
  sources = ["source.virtualbox-iso.alpine"]

  # Upload our application files to /tmp/app inside the VM
  provisioner "file" {
    source      = "../"
    destination = "/tmp/app"
  }

  # Run the setup script to install dependencies and lock down the OS
  provisioner "shell" {
    script = "scripts/setup.sh"
  }
}
