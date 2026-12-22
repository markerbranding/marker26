import type { ImageProps, StaticImageData } from "next/image";

// Inline previews generated from the matching public assets (10 px maximum edge).
const previews: Partial<Record<string, string>> = {
  "/about/team/adibe_mena.jpg": "data:image/webp;base64,UklGRmgAAABXRUJQVlA4IFwAAADwAQCdASoJAAoAAsBIJQBOgBullt/dugAA/rQtzdHoAjTqeog7fgCyjB5f6k5Xj97d8CgqkX74mWBUW3jjbLcX0p9vX64sYFGNbspE2cNfEs9rrvI/obkdEmAAAA==",
  "/about/team/miguel_espinosa.jpg": "data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAAAQAgCdASoJAAoAAsBIJZgCdAEf/Z1cfzQAAP7oT73IxOvTwVxq7Lct+jaZUSdni+gJDLuyc9Dn4dsWs9FPKEo5NutjuLPeN1FJyORuOsf08ultxEAAAA==",
  "/about/team/oswaldo_ancona.jpg": "data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAADwAQCdASoJAAoAAsBIJYgCdAD0mYiKMjAA/uAEdBbmGiw5sTAdP1Vo4dbPyTVUmT6GQkliYMv66uXe3MDM8kRkuSwvhahEbjmPbTb6wbAAAA==",
  "/clients/altozano.svg": "data:image/webp;base64,UklGRqIAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSDUAAAABYBzbdpIXD6zc3Vpg77CjBHqkxkxqiIgJgD35BpN+1/8xuAA/FgmUXjTlTT8DWjpSaeXCFgBWUDggRgAAANABAJ0BKgoABwACwEglkALDtigFgDiAAP7dG8w6zWOZXpDX++9W4vcnfuKT0QKKBIwyKYAhggzrnpc71WB9tk9R2/4AAAA=",
  "/clients/chapur.svg": "data:image/webp;base64,UklGRnAAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSDEAAAABYFpbe5NfpvfQm8Vje1UZAIdmCObPCBGREMexFoVCHIYq3G/4kh939Xgfc189JUQBAFZQOCAYAAAAMAEAnQEqCgAHAALASCWkAANwAP74zKAA",
  "/clients/deliciosa.svg": "data:image/webp;base64,UklGRpgAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSDoAAAABYFpbW5vnUbjmmQfNHNicjJIJmouL7xtBerJCREwAP12s1E30+753QJnzvu8bYMe076n2AGEoJN8BVlA4IDgAAACQAQCdASoKAAcAAsBIJQbeYl+9QYAA/vDBnbHYoRG0m+d6TTTutRI1j1VcAM0hwhPNQBEIwwAAAA==",
  "/clients/emeka.svg": "data:image/webp;base64,UklGRn4AAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSCsAAAABYBvJdpMvH0qRV+6F6YWOCGnBlgsdRETCLwHq2N93O/0JNMk+xVVXDJ8AAFZQOCAsAAAAsAEAnQEqCgAHAALASCWkAALaiReMAAD++cJGl/S/L94BS+Mc7iVN+jAAAAA=",
  "/clients/fotoideas.svg": "data:image/webp;base64,UklGRpwAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSDIAAAABd6CokSQ1t8wH33NzERFA5dUS8ZjuVxiEJOUQ3uGVQggilpRyCOcZIvqfhJHQV9+aDFZQOCBEAAAAkAEAnQEqCgAHAALASCWIAnR/AByAAP700v6QLlS6/8/6tQJljhr3mSe0xWgu00GCTXGkFYTzg0Gf5uF/y9hcgWQAAAA=",
  "/clients/futfastcoins.svg": "data:image/webp;base64,UklGRpQAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSC0AAAABZ6CgbRs21rNLawwWEYHoa9lS7sMgJCmLEEI8iUQSRTjBpRDR/wQg4WarwwMAVlA4IEAAAADQAQCdASoKAAcAAsBIJYwCw7ELMt11QAD+6hSLWCUbViYDreLLUxQcgaaYFydB65kHpl8ggXc4BbpVNvmX6KAA",
  "/clients/grandmarina.svg": "data:image/webp;base64,UklGRqQAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSDAAAAABYBzJtqlb9bY2vm2sf/6ZMYWImAD4i25xWorrXKepVZLZUjClGBBthcCCwB0j+AlWUDggTgAAAPABAJ0BKgoABwACwEgliAJ0fwAVj6V8AAD+5GYFadFW9e1U7n8DKreo+hF5G8jAGunDL/B5aXFMiq1fbPks/qtiD8Rf5AZUxdP0iKgAAA==",
  "/clients/iotam.svg": "data:image/webp;base64,UklGRoIAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSCkAAAABYBPZdqrjID0nbT6jAuxQB/lXEAkRkaQJJHD3sO/HPz2hgWKMmx1IBQBWUDggMgAAALABAJ0BKgoABwACwEgloAAC6Z5oMTYA/vagp+GX8/sjTgs96Ngxadw9Z/o5M/wAAAAA",
  "/clients/linmex.svg": "data:image/webp;base64,UklGRpwAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSC4AAAABYBsAQBK6YepQT/ARV5yc6wvP54SISDBVh0eEIs3I9h/79d3nSNUhSynWjIApVlA4IEgAAADQAQCdASoKAAcAAsBIJYgCdAEPCnk5AAD+75txciQQrVsDPGv/bojP6OIaIrW8A0ZcdtBwHe8xwfmnfOln84J0/Vd3sdFfAAA=",
  "/clients/luxperpetua.svg": "data:image/webp;base64,UklGRngAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSCsAAAABYBxJtpL9bri7XB1O5J8cP4WImAB4ZplXkDft2IY10Ezb+a7tBwBKKIn/AFZQOCAmAAAAkAEAnQEqCgAHAALASCWkAAKc+xQAAP73gm7+yfeqKPtpPipAAAA=",
  "/clients/mg.svg": "data:image/webp;base64,UklGRqAAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSDMAAAABYFpbe5M/vY3Rkz3iCuDwLIrDMQeKEcBmhIhImDLnu2muOED6/ru2ZV8Mup7D5lKShCkAVlA4IEYAAADwAQCdASoKAAcAAsBIJaACdAEU9vC0SwAA/tvngBZsjx/huOguBtucgNZR/itAHhVHi3UQlrvZK3nsn0dlr/8nJn9AAAAA",
  "/clients/nestea.svg": "data:image/webp;base64,UklGRrwAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSDsAAAABYFTbtpKLO0NPQgXiEIseJKCADh2m8hUyRMQEQBris+5yUzI9L1EAr9wIITMAkxBC7iYCimttKwX/AQBWUDggWgAAAPABAJ0BKgoABwACwEgloAJ0BiqHLRJAAAD7GxCX4rbJZtWkyN0Pj+UuWlsPpb0jDSLoqQJWBOeezS8RZbGVwSgDxaB/32SzNe2eDYk5fsM9jZdLcODVGnXgAA==",
  "/clients/nonacsa.svg": "data:image/webp;base64,UklGRqQAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSDkAAAABYBvbVqKPZB7RARFksBJt7KE1sRVYAVa11RAREwD/Rd+LN7fc/o11HXvYfV6PaaMAJpRJXhca/gIAVlA4IEQAAAAwAgCdASoKAAcAAsBIJYwCdEf/gY7ev6GNgAD+6Szufe27bvLqVwPBig0bLtueBd7UKQxrfJxn9Kdl39ar/zva7M+AAA==",
  "/clients/proalmex.svg": "data:image/webp;base64,UklGRpgAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSC8AAAABYBvZtpL73XAntx6ciCKYHwH91/FLiIhEUDVwAWgA63I//v1+f6Wz1lmdZb1FEABWUDggQgAAALABAJ0BKgoABwACwEglsAJ0WQAASEAA+g46G5CZd85PbswO9Q6UYRE9268Ps169QNkfu6t8537hLeeBJ+It+l0AAA==",
  "/clients/rivero.svg": "data:image/webp;base64,UklGRo4AAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSCwAAAABYBAAQBKmNHztUDfkk9ZFRWyIiAkA1UT3vUfJ/jzPsyRXclbcieiGWcKkDFZQOCA8AAAA8AEAnQEqCgAHAALASCWQAuwwR0GK0VaQAMrVCINVQOBNxfB/5tzzPjpcaV0ZNRdzr83GURH8/yccsAAA",
  "/clients/sany.svg": "data:image/webp;base64,UklGRowAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSC0AAAABYBMAYJJd7sPdPyLQiJcWLi9V6AcNIiLBJzikTheFsSuje5yed58vzMoe/AEAVlA4IDgAAABwAQCdASoKAAcAAsBIJbACdAF1AAD+645C2430vrLiF7f0mu/+fpeK/uv/CnTPrNG/s5M/xPAAAA==",
  "/clients/suhissa.svg": "data:image/webp;base64,UklGRoYAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSC4AAAABYBvZtpL73RpQXGJCMqcNUnL6L+CXEBGJIuJhFcB/6Y/ze+5tfZ0Zlq5q54RCVlA4IDIAAACQAQCdASoKAAcAAsBIJQAAXMZveAAA/unh9WHF7SvQsJgj+b20TzbAEtPhN1HbQAAAAA==",
  "/clients/valiplas.svg": "data:image/webp;base64,UklGRoQAAABXRUJQVlA4WAoAAAAQAAAACQAABgAAQUxQSC0AAAABYBTbVptHBwEfHFRPeEhPdtl140iIiERXqkSB4IHhX4/3WK+zKWuki0o7iy4AVlA4IDAAAABwAQCdASoKAAcAAsBIJZgCdAFAAAD+7Ixb8wtutNgJ4wn/s383P/3GVb5AC2maIAA=",
  "/icons/flags/mx.svg": "data:image/webp;base64,UklGRr4AAABXRUJQVlA4WAoAAAAQAAAACQAACQAAQUxQSEIAAAABcBVJtlqttaAjjhWwgf9MPtDCJA88RERITnYcqSXJp4WWRC6/WM1/eUMPG+w3LLDCXkMLLRT2vynvN5Zk59eVGhJWUDggVgAAABACAJ0BKgoACgACwEglsAJ0BivHCRZAbXAA/onWN5VrG4D7X5PhLtCGV0Jb3bsNS2KCne34BVHH26v9GJAo99ny5CYsPn/+WQf//IKn/uMuxfQwAAAA",
  "/icons/flags/us.svg": "data:image/webp;base64,UklGRtAAAABXRUJQVlA4WAoAAAAQAAAACQAACQAAQUxQSD0AAAABcFvbthLdBsmoxN2hKCIicnKnAIfUZ24PETEBgDScRy4AyO6/Bbybih0rT3btbK1ZZTAd6b8YgDle12gCAFZQOCBsAAAAEAIAnQEqCgAKAALASCWwAnQBLRyNKxL4AAD0VaUI9Mng67Hwjj7VwRKNomNFId9PtP4fmoP/jWEz92Xf/Qo380s81FrAH/0HbH/jBzsB3khXVwnfSAtKz3t+u6/x/zkjiCP8mJzE19rRX/AA",
  "/projects/anchor/anchor_apparel_logo_branding.jpg": "data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAABwAQCdASoKAAYAAsBIJbACdAF1AAD+5k7rl7s+8mw/sYmStCZK7aq6ev3+f/Qx8SCrP/6tD/9bip8/KwAAAA==",
  "/projects/anchor/thumb.jpg": "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAAAQAgCdASoKAAkAAsBIJbACdAEVvIj0eLQAAP7xsACx7IdQltVz51Yy0ysJpILUNmje5Js/doIdF/x5KzsVriKp/TENj1+vYAA=",
  "/projects/armarius/armarius_logo_vidrio.jpg": "data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAADwAQCdASoKAAYAAsBIJZQCdADyoK4STgAA/vS9ntiyullN+4xVX71Nrg/cluyw28sUXxIPADZcPjh7JgX27sggQAA=",
  "/projects/armarius/thumb.jpg": "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAAAwAgCdASoKAAkAAsBIJZACdAEQXM13S0ygAAD+6hyWljD3nqi5j2L5vG2MlduiY6NN8wsqkXiT7e8g6VPRgF+nx1Y7wAAA",
  "/projects/avica/avica_expo.jpg": "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAADwAQCdASoKAAYAAsBIJZQCdADciNs68gAA4n9WPjq7is2MReuoYQPeTmy3hJWKgGeZdY6MS7U0yuVnfkfHoN8smgmAAA==",
  "/projects/avica/thumb.jpg": "data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAADQAQCdASoKAAkAAsBIJQBOgB0+mcKdAAD+9L6dPpIX8V74ObLUtfr5BToVcpf3fxDwV/lzhfH8etRoQVcoAA==",
  "/projects/emeka/emeka_departamentos.jpg": "data:image/webp;base64,UklGRkQAAABXRUJQVlA4IDgAAACwAQCdASoKAAUAAsBIJZQAAu1lOQm4AMyj+ToKSb3QS1wpX4x6YivfWGFYz5W2hqQwe/t3iAAAAA==",
  "/projects/emeka/thumb.jpg": "data:image/webp;base64,UklGRmgAAABXRUJQVlA4IFwAAABQAgCdASoKAAkAAsBIJbACdLoAAv0Gfw3mAgAA/sh07UwlCwz/quJKxRFNXKrSprhL09wYn+PLd+ssZpHv5sgfFT/4ww/cEXtT3/gtd3/r0f5/vX/ur2WltAAAAA==",
  "/projects/fitpadel/fitpadel_anuncio_espectacular.jpg": "data:image/webp;base64,UklGRkwAAABXRUJQVlA4IEAAAAAQAgCdASoKAAYAAsBIJYwCdEf/gebnFqsAAP1T/jXEEu/bbDWmsQcQHH2OSy/d5qZpv3kv4k2Ur9Utx2DUDAAA",
  "/projects/fitpadel/thumb.jpg": "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAADwAQCdASoKAAkAAsBIJZQC7ADHS84TVAAA/ArT+J5iFDu4FvCCi7rz60pQra3lvoyNRfeLeXLXF4Gfa9QJYY0WP+xkbFaIfQAAAA==",
  "/projects/fotoideas/fotoideas_anuncio.jpg": "data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAADQAQCdASoKAAYAAsBIJaQAAp21yisYAAD+rX8gtDwyoFzEslrr7AH5ofj9cpnkwsAGw0lYaWOICsGDj71vToAAAAA=",
  "/projects/fotoideas/fotoideas_logo.gif": "data:image/webp;base64,UklGRiYAAABXRUJQVlA4IBoAAABQAQCdASoKAAYAAsBIJaQABDOAAP74LwAAAA==",
  "/projects/fotoideas/thumb.jpg": "data:image/webp;base64,UklGRlgAAABXRUJQVlA4IEwAAADQAQCdASoKAAkAAsBIJZwCw7DZm9CakAD+MQ1v4ZLUxeRC+58qLZF7i+ac4FQ3upMLf6W4kGObvS63LYY7Rhvm4X6kIDlN9fuxAAAA",
  "/projects/grandmarina/grandmarina_portada.jpg": "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAACwAQCdASoKAAYAAsBIJQBOgBsxt1QAAMtOd6f9jiyPw+P3memD3XWlRqYnP5/zy9GgRNj09cuTwWQroMFBhMIDuAAAAA==",
  "/projects/grandmarina/thumb.jpg": "data:image/webp;base64,UklGRkgAAABXRUJQVlA4IDwAAADwAQCdASoKAAkAAsBIJZACdAELYMJq7+AA/ve+s2AbTIwRlCIv+e5ZABZZ9f3Akg13pTFtcbmo7eWgAAA=",
  "/projects/haustiere/hasutiere_gorro.jpg": "data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAADQAQCdASoKAAYAAsBIJaACdAEf99vmwAD+9UTFVJAA2F2YA+dpWmlN4czC9Mmd7cAcRqXtJhIAda8/YeAAAA==",
  "/projects/haustiere/haustiere_logo.gif": "data:image/webp;base64,UklGRiYAAABXRUJQVlA4IBoAAABQAQCdASoKAAYAAsBIJaQABDOAAP74LwAAAA==",
  "/projects/haustiere/thumb.jpg": "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAACwAQCdASoKAAkAAsBIJbACdADZTfMAAP6zLrn7VGxa5H7jPBoQIcX6cALHLVqQFFmn/5Nf3AeRsylCasw/ycbr47UlMAgA",
  "/projects/johnny-rockets/johnny_rockets_van_camino.jpg": "data:image/webp;base64,UklGRkoAAABXRUJQVlA4ID4AAADwAQCdASoKAAYAAsBIJZQCdAEQ+tVH1gAA/uiUqESVzi1tIppCej0ynRMjf+Buw8nY4qA9snqyAzCVblwAAA==",
  "/projects/johnny-rockets/thumb.jpg": "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAAAQAgCdASoKAAkAAsBIJZQCw7EXZDvoBvoAAP7nr5lAN3aO4fcrFZQ0AKj5B/2Huctw5IvqyYwUWUPhBPaQD01rWhj9dyXxhDFmKBLL5+WF0KwA",
  "/projects/linmex/linmex_imagotipo.jpg": "data:image/webp;base64,UklGRkAAAABXRUJQVlA4IDQAAACQAQCdASoKAAYAAsBIJZwAAkq/4AAA/vbF8UeIawAOMZO7uSgrn/110mioRNeRmP6VNBAA",
  "/projects/linmex/thumb.jpg": "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAAAwAgCdASoKAAkAAsBIJYwC7DBAAXSGg6KpAAD+z3tyIfTPk2VLgndO46KWDKMrvfqnDx2zZtLsReOiZDbO8SQ3WO45PnAZ4QCCjoQYzISCOwE9AAA=",
  "/projects/nervo/nervo_lona.jpg": "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAADwAQCdASoKAAYAAsBIJYwCsAEQ/YcLySgA/us1k9YIojdoS0zozxjNqqF3pAxz5F4wdv6t+QReEWW6VOV/dND1S1MAAA==",
  "/projects/nervo/thumb.jpg": "data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAAAQAgCdASoKAAkAAsBIJZQCdIExE55F7MRUAP7gC8u0viAfz+LXvpbRmfb0drhnYplPmTcG9eHd8XGK7qOEunpRA+4jI2LLQsrDkYi+HJz4AA==",
  "/projects/ravelos/ravelos_bebida.jpg": "data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAADwAQCdASoKAAUAAsBIJQBOhxAAIYTyfpAA/j4eNdjnU3hlDMXwXuJbbRNuXxClk9eXI1dOKI5z4cAA",
  "/projects/ravelos/ravelos_logo.gif": "data:image/webp;base64,UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoKAAoAAsBIJaQAA3AA/vhNAAA=",
  "/projects/ravelos/thumb.jpg": "data:image/webp;base64,UklGRmYAAABXRUJQVlA4IFoAAADQAQCdASoKAAkAAsBIJbACdADdGqHWwAD+0qaBIW61Lsp4JfADd4H87JFAmdPcm0egMVCMcYzKJWVyU5dl2asOImitchoHR2ls3Lv3Eb/btPLM/4Ff8/vTQAA=",
  "/projects/suhissa/suhissa_foto_logo_fachada.jpg": "data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAADQAQCdASoKAAYAAsBIJZwAAupyVJlAwAD9/TpJzfYw7TtmcKQh3K87Sw0CRwAA",
  "/projects/suhissa/thumb.jpg": "data:image/webp;base64,UklGRkIAAABXRUJQVlA4IDYAAACQAQCdASoKAAkAAsBIJbACdLoAA5gA/vDXi1eL2Xl/8Fhqve7I/ru8ouC78cAAU/Yutq/gAAA=",
  "/quote/quote_intro_example_b.jpg": "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAAAQAgCdASoGAAoAAsBIJbACdAEfB44n9AUAAP5y8lG/9o0je6jgPZb8C9g3C/MOHtfcUpZU1FUKebgD7/4NfiYj9mNGUS4AAAA=",
  "/services/web/monitor_base_web_development_service.png": "data:image/webp;base64,UklGRoAAAABXRUJQVlA4WAoAAAAQAAAACQAABwAAQUxQSDQAAAABYBRJkiK3Z+AMogB+LtoYqGMNETEBFadt3EkPwEkFx+wLMFL+EVEzMyFkHMBJ07Y856MDVlA4ICYAAADQAQCdASoKAAgAAsBIJaQAAvae2/WggAD+8NLL6eWsARMeGgAAAA==",
  "/testimonial/emeka.jpg": "data:image/webp;base64,UklGRkQAAABXRUJQVlA4IDgAAACQAQCdASoKAAoAAsBIJagCdLoAA5gA/u/5nRDzrDROxG0eQ1tohAv/mCfy6+XXl3+j64RZAQAAAA==",
  "/testimonial/haustiere.jpg": "data:image/webp;base64,UklGRkgAAABXRUJQVlA4IDwAAADQAQCdASoKAAoAAsBIJQAAW8eW3gSkAAD++OKeerfSzFUffUqd3wsJGX/osEvivlW8jzPP+Wd4AM0QAAA=",
  "/testimonial/linmex.jpg": "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAACQAgCdASoKAAoAAsBIJbACdLoB+ACAAAafxNk7AAD5YbcvSq6gdsUZUpE57zI/hOW2bNP78mjn/4wjiUcuogu65vf/ORlstlAOvxNnibPm0AAA",
  "/testimonial/setgo.jpg": "data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAAAwAgCdASoKAAoAAsBIJaQAD4AQxUNhjHSYAAD+5uik3AeAZFB03uyBI2Y/fvl0FMW1ApSB/EFwXD1IysH35EgAAAA=",
};

const neutralPlaceholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'%3E%3Crect width='1' height='1' fill='%23808080' fill-opacity='.12'/%3E%3C/svg%3E";

export function blurPlaceholder(src: string | StaticImageData): Pick<ImageProps, "placeholder" | "blurDataURL"> {
  if (typeof src !== "string" && src.blurDataURL) {
    return { placeholder: "blur" };
  }

  const preview = typeof src === "string" ? previews[src] : undefined;
  return preview
    ? { placeholder: "blur", blurDataURL: preview }
    : { placeholder: neutralPlaceholder };
}
