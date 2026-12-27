#!/bin/bash
# 开着的时候不让 Mac 自己睡着，不然手机会打不开
cd "$(dirname "$0")" && exec caffeinate -i python3 phone.py
